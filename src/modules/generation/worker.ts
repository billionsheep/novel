import { randomUUID } from "crypto";

import {
  ChapterStatus,
  DraftReviewStatus,
  GenerationJob,
  GenerationJobStatus,
  GenerationJobType,
  GenerationRunStatus,
} from "@prisma/client";
import { writeRunArtifact } from "../../lib/files";
import { prisma } from "../../lib/prisma";
import { truncate } from "../../lib/utils";
import { ContextBuilder, formatContextForPrompt } from "./context-builder";
import { ModelClient } from "./model-client";
import { buildPrompt } from "./prompts";
import {
  chapterDraftPayloadSchema,
  chapterMetadataPayloadSchema,
  chapterPlanPayloadSchema,
  storySummaryPayloadSchema,
  topicCandidatePayloadSchema,
} from "./types";
import { z } from "zod";

const topicCandidateResultSchema = z.object({
  candidates: z.array(
    z.object({
      title: z.string(),
      genre: z.string().optional().default("待补充"),
      hook: z.string(),
      protagonist: z.string(),
      conflict: z.string(),
      riskNote: z.string().optional().default(""),
      score: z.number().int().min(1).max(100).default(80),
    }),
  ),
});

const storySummaryResultSchema = z.object({
  logline: z.string(),
  summary: z.string(),
  audienceAngle: z.string().optional().default(""),
});

const chapterPlanResultSchema = z.object({
  chapters: z.array(
    z.object({
      chapterNumber: z.number().int().min(1),
      title: z.string(),
      arcTitle: z.string().optional().default(""),
      goal: z.string(),
      conflict: z.string(),
      requiredBeats: z.string(),
      hook: z.string(),
      targetWords: z.number().int().min(1200).max(5000).default(2500),
    }),
  ),
});

const chapterDraftResultSchema = z.object({
  title: z.string(),
  body: z.string(),
  summary: z.string(),
});

const chapterMetadataResultSchema = z.object({
  title: z.string(),
  blurb: z.string(),
  tags: z.array(z.string()).max(8).default([]),
});

export async function runWorkerLoop() {
  while (true) {
    const processed = await processNextJob();
    if (!processed) {
      await sleep(2500);
    }
  }
}

export async function processNextJob() {
  const nextJob = await prisma.generationJob.findFirst({
    where: { status: GenerationJobStatus.QUEUED },
    orderBy: { createdAt: "asc" },
  });

  if (!nextJob) {
    return false;
  }

  await prisma.generationJob.update({
    where: { id: nextJob.id },
    data: {
      status: GenerationJobStatus.RUNNING,
      startedAt: new Date(),
      lastError: null,
      attemptCount: { increment: 1 },
    },
  });

  const run = await prisma.generationRun.create({
    data: {
      jobId: nextJob.id,
      status: GenerationRunStatus.RUNNING,
      promptKey: nextJob.type.toLowerCase(),
      promptVersion: `${nextJob.type.toLowerCase()}.txt`,
    },
  });

  try {
    const result = await executeJob(nextJob, run.id);

    await prisma.generationRun.update({
      where: { id: run.id },
      data: {
        status: GenerationRunStatus.SUCCEEDED,
        modelName: result.modelName,
        promptKey: result.promptKey,
        promptVersion: result.promptVersion,
        contextSnapshot: result.contextSnapshot as never,
        inputSnapshotPath: result.inputSnapshotPath,
        rawResponsePath: result.rawResponsePath,
        rawResponseJson: result.rawResponse as never,
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
        estimatedCostUsd: result.estimatedCostUsd,
        completedAt: new Date(),
      },
    });

    await prisma.generationJob.update({
      where: { id: nextJob.id },
      data: {
        status: GenerationJobStatus.SUCCEEDED,
        finishedAt: new Date(),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "生成任务失败";

    await prisma.generationRun.update({
      where: { id: run.id },
      data: {
        status: GenerationRunStatus.FAILED,
        errorMessage: message,
        completedAt: new Date(),
      },
    });

    await prisma.generationJob.update({
      where: { id: nextJob.id },
      data: {
        status: GenerationJobStatus.FAILED,
        lastError: message,
        finishedAt: new Date(),
      },
    });
  }

  return true;
}

async function executeJob(job: GenerationJob, runId: string) {
  const client = await ModelClient.create();

  switch (job.type) {
    case GenerationJobType.TOPIC_CANDIDATES:
      return runTopicCandidateJob(job, runId, client);
    case GenerationJobType.STORY_SUMMARY:
      return runStorySummaryJob(job, runId, client);
    case GenerationJobType.CHAPTER_PLAN:
      return runChapterPlanJob(job, runId, client);
    case GenerationJobType.CHAPTER_DRAFT:
      return runChapterDraftJob(job, runId, client);
    case GenerationJobType.CHAPTER_METADATA:
      return runChapterMetadataJob(job, runId, client);
    default:
      throw new Error(`未支持的任务类型: ${job.type}`);
  }
}

async function runTopicCandidateJob(job: GenerationJob, runId: string, client: ModelClient) {
  const payload = topicCandidatePayloadSchema.parse(job.payload);
  const prompt = await buildPrompt("topic_candidates", {
    seedText: payload.seedText,
    batchSize: payload.batchSize,
  });

  const inputSnapshot = {
    payload,
    prompt,
  };

  const response = await client.generateJson(topicCandidateResultSchema, prompt);
  const batchKey = `batch-${randomUUID()}`;

  await prisma.topicCandidate.createMany({
    data: response.data.candidates.slice(0, payload.batchSize).map((candidate) => ({
      batchKey,
      seedText: payload.seedText,
      title: candidate.title,
      genre: candidate.genre,
      hook: candidate.hook,
      protagonist: candidate.protagonist,
      conflict: candidate.conflict,
      riskNote: candidate.riskNote,
      score: candidate.score,
    })),
  });

  return persistRunArtifacts(job.id, runId, inputSnapshot, response);
}

async function runStorySummaryJob(job: GenerationJob, runId: string, client: ModelClient) {
  const payload = storySummaryPayloadSchema.parse(job.payload);
  const context = await ContextBuilder.buildFor(job.type, payload.projectId);
  const prompt = await buildPrompt("story_summary", {
    contextText: formatContextForPrompt(context),
  });

  const inputSnapshot = {
    payload,
    context,
    prompt,
  };

  const response = await client.generateJson(storySummaryResultSchema, prompt);

  await prisma.novelProject.update({
    where: { id: payload.projectId },
    data: {
      logline: response.data.logline,
      summary: [response.data.summary, response.data.audienceAngle].filter(Boolean).join("\n\n"),
      currentStage: "已生成项目摘要",
    },
  });

  return persistRunArtifacts(job.id, runId, inputSnapshot, response, context);
}

async function runChapterPlanJob(job: GenerationJob, runId: string, client: ModelClient) {
  const payload = chapterPlanPayloadSchema.parse(job.payload);
  const context = await ContextBuilder.buildFor(job.type, payload.projectId);
  const prompt = await buildPrompt("chapter_plan", {
    contextText: formatContextForPrompt(context),
    startChapter: payload.startChapter,
    count: payload.count,
  });

  const inputSnapshot = {
    payload,
    context,
    prompt,
  };

  const response = await client.generateJson(chapterPlanResultSchema, prompt);

  for (const chapter of response.data.chapters.slice(0, payload.count)) {
    const existing = await prisma.chapterPlan.findUnique({
      where: {
        projectId_chapterNumber: {
          projectId: payload.projectId,
          chapterNumber: chapter.chapterNumber,
        },
      },
      include: {
        drafts: {
          select: {
            id: true,
          },
          take: 1,
        },
      },
    });

    if (existing && existing.drafts.length > 0) {
      continue;
    }

    await prisma.chapterPlan.upsert({
      where: {
        projectId_chapterNumber: {
          projectId: payload.projectId,
          chapterNumber: chapter.chapterNumber,
        },
      },
      create: {
        projectId: payload.projectId,
        chapterNumber: chapter.chapterNumber,
        title: chapter.title,
        arcTitle: chapter.arcTitle,
        goal: chapter.goal,
        conflict: chapter.conflict,
        requiredBeats: chapter.requiredBeats,
        hook: chapter.hook,
        targetWords: chapter.targetWords,
        status: ChapterStatus.PLANNED,
      },
      update: {
        title: chapter.title,
        arcTitle: chapter.arcTitle,
        goal: chapter.goal,
        conflict: chapter.conflict,
        requiredBeats: chapter.requiredBeats,
        hook: chapter.hook,
        targetWords: chapter.targetWords,
      },
    });
  }

  await prisma.novelProject.update({
    where: { id: payload.projectId },
    data: {
      currentStage: `已规划第 ${payload.startChapter} - ${payload.startChapter + payload.count - 1} 章`,
    },
  });

  return persistRunArtifacts(job.id, runId, inputSnapshot, response, context);
}

async function runChapterDraftJob(job: GenerationJob, runId: string, client: ModelClient) {
  const payload = chapterDraftPayloadSchema.parse(job.payload);
  const context = await ContextBuilder.buildFor(job.type, payload.projectId, payload.chapterPlanId);

  if (!context.chapterPlan) {
    throw new Error("章节计划不存在，无法生成正文");
  }

  const prompt = await buildPrompt("chapter_draft", {
    contextText: formatContextForPrompt(context),
    chapterTitle: context.chapterPlan.title,
    chapterGoal: context.chapterPlan.goal,
    chapterConflict: context.chapterPlan.conflict,
    chapterHook: context.chapterPlan.hook,
    targetWords: context.chapterPlan.targetWords,
  });

  const inputSnapshot = {
    payload,
    context,
    prompt,
  };

  const response = await client.generateJson(chapterDraftResultSchema, prompt);

  const latestDraft = await prisma.chapterDraft.findFirst({
    where: {
      chapterPlanId: payload.chapterPlanId,
    },
    orderBy: {
      version: "desc",
    },
  });

  const version = (latestDraft?.version ?? 0) + 1;

  const draft = await prisma.chapterDraft.create({
    data: {
      projectId: payload.projectId,
      chapterPlanId: payload.chapterPlanId,
      version,
      title: response.data.title,
      body: response.data.body.trim(),
      summary: response.data.summary,
      reviewStatus: DraftReviewStatus.PENDING,
    },
  });

  const currentPlan = await prisma.chapterPlan.findUniqueOrThrow({
    where: { id: payload.chapterPlanId },
  });

  await prisma.chapterPlan.update({
    where: { id: payload.chapterPlanId },
    data: {
      title: currentPlan.title || response.data.title,
      status: ChapterStatus.REVIEW,
      selectedDraftId: currentPlan.selectedDraftId ?? draft.id,
    },
  });

  if (!currentPlan.selectedDraftId) {
    await prisma.chapterSummary.upsert({
      where: {
        chapterPlanId: payload.chapterPlanId,
      },
      create: {
        projectId: payload.projectId,
        chapterPlanId: payload.chapterPlanId,
        sourceDraftId: draft.id,
        content: draft.summary,
      },
      update: {
        sourceDraftId: draft.id,
        content: draft.summary,
      },
    });
  }

  return persistRunArtifacts(job.id, runId, inputSnapshot, response, context);
}

async function runChapterMetadataJob(job: GenerationJob, runId: string, client: ModelClient) {
  const payload = chapterMetadataPayloadSchema.parse(job.payload);
  const context = await ContextBuilder.buildFor(job.type, payload.projectId, payload.chapterPlanId);
  const draft = await prisma.chapterDraft.findFirst({
    where: {
      id: payload.draftId,
      chapterPlanId: payload.chapterPlanId,
      projectId: payload.projectId,
    },
  });

  const fallbackDraft =
    draft ??
    (await prisma.chapterDraft.findFirst({
      where: {
        chapterPlanId: payload.chapterPlanId,
        projectId: payload.projectId,
      },
      orderBy: {
        createdAt: "desc",
      },
    }));

  if (!fallbackDraft) {
    throw new Error("当前章节还没有草稿，无法生成元信息");
  }

  const prompt = await buildPrompt("chapter_metadata", {
    contextText: formatContextForPrompt(context),
    chapterTitle: fallbackDraft.title,
    chapterBodyPreview: truncate(fallbackDraft.body, 4000),
  });

  const inputSnapshot = {
    payload,
    context,
    prompt,
    draftId: fallbackDraft.id,
  };

  const response = await client.generateJson(chapterMetadataResultSchema, prompt);

  await prisma.chapterDraft.update({
    where: {
      id: fallbackDraft.id,
    },
    data: {
      metadataJson: response.data as never,
    },
  });

  return persistRunArtifacts(job.id, runId, inputSnapshot, response, context);
}

async function persistRunArtifacts(
  jobId: string,
  runId: string,
  inputSnapshot: unknown,
  response: {
    modelName: string;
    promptKey: string;
    promptVersion: string;
    promptTokens: number | null;
    completionTokens: number | null;
    estimatedCostUsd: number;
    rawResponse: unknown;
  },
  contextSnapshot?: unknown,
) {
  const inputSnapshotPath = await writeRunArtifact(
    jobId,
    `${runId}-input.json`,
    JSON.stringify(inputSnapshot, null, 2),
  );

  const rawResponsePath = await writeRunArtifact(
    jobId,
    `${runId}-response.json`,
    JSON.stringify(response.rawResponse, null, 2),
  );

  return {
    ...response,
    inputSnapshotPath,
    rawResponsePath,
    contextSnapshot,
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
