import { StoryBibleKind } from "@prisma/client";
import { access } from "fs/promises";

import { ensureBaseDirectories } from "../lib/files";
import { prisma } from "../lib/prisma";
import { exportSelectedDraft, recordPublish } from "../modules/export/service";
import { processNextJob } from "../modules/generation/worker";
import {
  queueChapterDraftGeneration,
  queueChapterMetadataGeneration,
  queueChapterPlanGeneration,
  queueStorySummaryGeneration,
  selectDraft,
} from "../modules/planning/service";
import { saveModelSettings } from "../modules/settings/service";
import { createCharacterCard, createStoryBibleItem } from "../modules/story-bible/service";
import { adoptTopicCandidate, queueTopicCandidateGeneration } from "../modules/topics/service";

async function main() {
  await ensureBaseDirectories();
  await saveModelSettings({
    baseUrl: "mock://local",
    apiKey: "",
    model: "mock-serial-novelist",
    temperature: 0.7,
    maxTokens: 3200,
  });

  const seedText = `smoke-${Date.now()} 都市逆袭，主角能听见谎话回声，前三章必须有强爆点。`;
  const topicJob = await queueTopicCandidateGeneration(seedText, 5);
  await waitForJobs([topicJob.id]);

  const candidate = await prisma.topicCandidate.findFirstOrThrow({
    where: { seedText },
    orderBy: [{ score: "desc" }, { createdAt: "asc" }],
  });

  const project = await adoptTopicCandidate(candidate.id);

  await seedProjectBible(project.id);

  const summaryJob = await queueStorySummaryGeneration(project.id);
  await waitForJobs([summaryJob.id]);

  const planJob = await queueChapterPlanGeneration(project.id, 1, 3);
  await waitForJobs([planJob.id]);

  const chapter = await prisma.chapterPlan.findFirstOrThrow({
    where: { projectId: project.id, chapterNumber: 1 },
  });

  const draftJobOne = await queueChapterDraftGeneration(project.id, chapter.id);
  await waitForJobs([draftJobOne.id]);

  const draftJobTwo = await queueChapterDraftGeneration(project.id, chapter.id);
  await waitForJobs([draftJobTwo.id]);

  const drafts = await prisma.chapterDraft.findMany({
    where: {
      projectId: project.id,
      chapterPlanId: chapter.id,
    },
    orderBy: { version: "asc" },
  });

  if (drafts.length < 2) {
    throw new Error("Smoke test 预期至少生成两个草稿版本。");
  }

  const selectedDraft = drafts[drafts.length - 1];
  await selectDraft(project.id, chapter.id, selectedDraft.id);

  const metadataJob = await queueChapterMetadataGeneration(project.id, chapter.id, selectedDraft.id);
  await waitForJobs([metadataJob.id]);

  await exportSelectedDraft(project.id, chapter.id);
  const fanqieArtifact = await prisma.exportArtifact.findFirst({
    where: {
      projectId: project.id,
      chapterPlanId: chapter.id,
      profile: "FANQIE_TXT",
    },
    orderBy: { createdAt: "desc" },
  });

  if (!fanqieArtifact) {
    throw new Error("Smoke test 预期导出 fanqie.txt 产物。");
  }

  await access(fanqieArtifact.filePath);

  await recordPublish({
    projectId: project.id,
    chapterPlanId: chapter.id,
    exportArtifactId: fanqieArtifact.id,
    platform: "番茄",
    status: "PUBLISHED",
    note: "mock smoke test",
    resultUrl: "https://example.com/mock-smoke",
    publishedAt: new Date(),
  });

  const [jobCount, runCount, exportCount, publishCount, projectState] = await Promise.all([
    prisma.generationJob.count({ where: { projectId: project.id } }),
    prisma.generationRun.count({ where: { job: { projectId: project.id } } }),
    prisma.exportArtifact.count({ where: { projectId: project.id } }),
    prisma.publishRecord.count({ where: { projectId: project.id } }),
    prisma.chapterPlan.findUniqueOrThrow({
      where: { id: chapter.id },
      include: { selectedDraft: true },
    }),
  ]);

  if (!projectState.selectedDraftId || !projectState.selectedDraft) {
    throw new Error("Smoke test 预期章节存在正式稿。");
  }

  console.log(
    JSON.stringify(
      {
        seedText,
        projectId: project.id,
        projectTitle: project.title,
        chapterId: chapter.id,
        selectedDraftId: projectState.selectedDraftId,
        selectedDraftTitle: projectState.selectedDraft.title,
        jobCount,
        runCount,
        draftCount: drafts.length,
        exportCount,
        publishCount,
        fanqiePath: fanqieArtifact.filePath,
      },
      null,
      2,
    ),
  );
}

async function seedProjectBible(projectId: string) {
  await createStoryBibleItem({
    projectId,
    kind: StoryBibleKind.WORLD,
    title: "能力规则",
    content: "主角只能在近距离对话时听见谎话回声，每次使用后会出现短暂耳鸣。",
  });
  await createStoryBibleItem({
    projectId,
    kind: StoryBibleKind.TABOO,
    title: "写作禁区",
    content: "不要把能力写成万能挂，不要让前三章变成长篇设定讲解。",
  });
  await createStoryBibleItem({
    projectId,
    kind: StoryBibleKind.STYLE_SAMPLE,
    title: "风格要求",
    content: "短句推进，冲突先行，每章结尾必须留下一步更危险的动作。",
  });

  await createCharacterCard({
    projectId,
    name: "林砚",
    role: "主角",
    profile: "夜班处理员，穷但机警，习惯先观察再行动。",
    goal: "先活下来，再把真相撬开。",
    conflict: "越会听见别人话里的破绽，就越难装作没看到。",
    notes: "主观能动性强，不是等人来救的类型。",
  });
  await createCharacterCard({
    projectId,
    name: "苏晚",
    role: "记者 / 搭档",
    profile: "调查型记者，闻到线索就不松手。",
    goal: "找到能真正改变命运的大新闻。",
    conflict: "她不轻易信任何人的说辞，也不喜欢被利用。",
    notes: "和主角既互相试探也互相抬一手。",
  });
}

async function waitForJobs(jobIds: string[]) {
  let guard = 0;

  while (guard < 80) {
    const jobs = await prisma.generationJob.findMany({
      where: {
        id: {
          in: jobIds,
        },
      },
    });

    if (jobs.some((job) => job.status === "FAILED" || job.status === "CANCELLED")) {
      throw new Error(
        `Smoke test 任务失败: ${jobs
          .map((job) => `${job.type}:${job.status}${job.lastError ? `(${job.lastError})` : ""}`)
          .join(", ")}`,
      );
    }

    if (jobs.length === jobIds.length && jobs.every((job) => job.status === "SUCCEEDED")) {
      return;
    }

    await processNextJob();
    guard += 1;
  }

  throw new Error(`Smoke test 等待任务超时: ${jobIds.join(", ")}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
