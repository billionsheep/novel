import { z } from "zod";

export const topicCandidatePayloadSchema = z.object({
  seedText: z.string().min(1, "请先输入选题种子"),
  batchSize: z.number().int().min(3).max(10).default(5),
});

export const storySummaryPayloadSchema = z.object({
  projectId: z.string().min(1),
});

export const chapterPlanPayloadSchema = z.object({
  projectId: z.string().min(1),
  startChapter: z.number().int().min(1),
  count: z.number().int().min(1).max(10).default(3),
});

export const chapterDraftPayloadSchema = z.object({
  projectId: z.string().min(1),
  chapterPlanId: z.string().min(1),
});

export const chapterMetadataPayloadSchema = z.object({
  projectId: z.string().min(1),
  chapterPlanId: z.string().min(1),
  draftId: z.string().min(1).optional(),
});
