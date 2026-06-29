import { GenerationJobStatus, GenerationJobType } from "@prisma/client";
import { prisma } from "../../lib/prisma";

export async function enqueueGenerationJob(input: {
  type: GenerationJobType;
  payload: unknown;
  projectId?: string;
  chapterPlanId?: string;
}) {
  return prisma.generationJob.create({
    data: {
      type: input.type,
      projectId: input.projectId,
      chapterPlanId: input.chapterPlanId,
      payload: input.payload as never,
      status: "QUEUED",
    },
  });
}

export async function listRecentJobs(projectId?: string) {
  return prisma.generationJob.findMany({
    where: projectId
      ? {
          projectId,
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 12,
  });
}

export async function retryGenerationJob(jobId: string) {
  const job = await prisma.generationJob.findUnique({
    where: { id: jobId },
  });

  if (!job) {
    throw new Error("任务不存在");
  }

  if (job.status !== GenerationJobStatus.FAILED && job.status !== GenerationJobStatus.CANCELLED) {
    throw new Error("只有失败或已取消的任务才能重试");
  }

  return prisma.generationJob.update({
    where: { id: jobId },
    data: {
      status: GenerationJobStatus.QUEUED,
      lastError: null,
      startedAt: null,
      finishedAt: null,
    },
  });
}
