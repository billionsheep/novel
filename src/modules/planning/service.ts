import { ChapterStatus, GenerationJobType } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { enqueueGenerationJob } from "../generation/job-service";

export async function queueStorySummaryGeneration(projectId: string) {
  return enqueueGenerationJob({
    type: GenerationJobType.STORY_SUMMARY,
    payload: { projectId },
    projectId,
  });
}

export async function queueChapterPlanGeneration(projectId: string, startChapter: number, count: number) {
  return enqueueGenerationJob({
    type: GenerationJobType.CHAPTER_PLAN,
    payload: { projectId, startChapter, count },
    projectId,
  });
}

export async function queueChapterDraftGeneration(projectId: string, chapterPlanId: string) {
  return enqueueGenerationJob({
    type: GenerationJobType.CHAPTER_DRAFT,
    payload: { projectId, chapterPlanId },
    projectId,
    chapterPlanId,
  });
}

export async function queueChapterMetadataGeneration(projectId: string, chapterPlanId: string, draftId?: string) {
  return enqueueGenerationJob({
    type: GenerationJobType.CHAPTER_METADATA,
    payload: { projectId, chapterPlanId, draftId },
    projectId,
    chapterPlanId,
  });
}

export async function saveChapterPlan(input: {
  projectId: string;
  planId?: string;
  chapterNumber: number;
  title: string;
  arcTitle?: string;
  goal: string;
  conflict: string;
  requiredBeats: string;
  hook: string;
  targetWords: number;
}) {
  const payload = {
    projectId: input.projectId,
    chapterNumber: input.chapterNumber,
    title: input.title.trim() || `第${input.chapterNumber}章`,
    arcTitle: input.arcTitle?.trim() || null,
    goal: input.goal.trim() || "待补充",
    conflict: input.conflict.trim() || "待补充",
    requiredBeats: input.requiredBeats.trim() || "待补充",
    hook: input.hook.trim() || "待补充",
    targetWords: input.targetWords,
  };

  if (input.planId) {
    return prisma.chapterPlan.update({
      where: { id: input.planId },
      data: payload,
    });
  }

  return prisma.chapterPlan.create({
    data: {
      ...payload,
      status: ChapterStatus.PLANNED,
    },
  });
}

export async function selectDraft(projectId: string, chapterPlanId: string, draftId: string) {
  const draft = await prisma.chapterDraft.findFirst({
    where: {
      id: draftId,
      projectId,
      chapterPlanId,
    },
  });

  if (!draft) {
    throw new Error("草稿不存在，无法设为正式稿");
  }

  await prisma.$transaction([
    prisma.chapterPlan.update({
      where: { id: chapterPlanId },
      data: {
        selectedDraftId: draftId,
        status: "REVIEW",
      },
    }),
    prisma.chapterSummary.upsert({
      where: { chapterPlanId },
      create: {
        projectId,
        chapterPlanId,
        sourceDraftId: draft.id,
        content: draft.summary,
      },
      update: {
        sourceDraftId: draft.id,
        content: draft.summary,
      },
    }),
  ]);
}

export async function updateDraftReviewStatus(input: {
  draftId: string;
  reviewStatus: "APPROVED" | "REJECTED" | "PENDING";
  reviewerNote?: string;
}) {
  return prisma.chapterDraft.update({
    where: {
      id: input.draftId,
    },
    data: {
      reviewStatus: input.reviewStatus,
      reviewerNote: input.reviewerNote?.trim() || null,
    },
  });
}
