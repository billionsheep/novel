import { GenerationJobType } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { enqueueGenerationJob } from "../generation/job-service";
import { createProject } from "../projects/service";

export async function queueTopicCandidateGeneration(seedText: string, batchSize: number) {
  return enqueueGenerationJob({
    type: GenerationJobType.TOPIC_CANDIDATES,
    payload: {
      seedText,
      batchSize,
    },
  });
}

export async function adoptTopicCandidate(candidateId: string) {
  const candidate = await prisma.topicCandidate.findUnique({
    where: { id: candidateId },
  });

  if (!candidate) {
    throw new Error("候选选题不存在");
  }

  if (candidate.projectId) {
    return prisma.novelProject.findUniqueOrThrow({
      where: { id: candidate.projectId },
    });
  }

  const project = await createProject({
    title: candidate.title,
    genre: candidate.genre ?? "待补充",
    audience: "番茄偏大众读者",
    targetPlatform: "番茄",
    styleNotes: `核心卖点：${candidate.hook}`,
    forbiddenRules: candidate.riskNote ?? "",
    targetWords: 500000,
    logline: candidate.hook,
    summary: `${candidate.protagonist}\n\n${candidate.conflict}`,
  });

  await prisma.$transaction([
    prisma.topicCandidate.updateMany({
      where: {
        batchKey: candidate.batchKey,
        projectId: null,
      },
      data: {
        projectId: project.id,
      },
    }),
    prisma.topicCandidate.update({
      where: { id: candidate.id },
      data: {
        projectId: project.id,
        adoptedAt: new Date(),
      },
    }),
    prisma.novelProject.update({
      where: { id: project.id },
      data: {
        chosenTopicCandidateId: candidate.id,
        currentStage: "已采纳选题候选",
      },
    }),
  ]);

  return project;
}
