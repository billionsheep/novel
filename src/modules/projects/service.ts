import { prisma } from "../../lib/prisma";
import { slugifyText } from "../../lib/utils";

export async function createProject(input: {
  title: string;
  genre: string;
  audience?: string;
  targetPlatform: string;
  styleNotes?: string;
  forbiddenRules?: string;
  targetWords: number;
  logline?: string;
  summary?: string;
}) {
  const title = input.title.trim();
  if (!title) {
    throw new Error("项目标题不能为空");
  }

  const projectKey = `${slugifyText(title) || "novel"}-${Math.random().toString(36).slice(2, 8)}`;

  return prisma.novelProject.create({
    data: {
      projectKey,
      title,
      genre: input.genre.trim() || "待补充",
      audience: input.audience?.trim() || null,
      targetPlatform: input.targetPlatform.trim() || "番茄",
      styleNotes: input.styleNotes?.trim() || null,
      forbiddenRules: input.forbiddenRules?.trim() || null,
      targetWords: input.targetWords,
      logline: input.logline?.trim() || null,
      summary: input.summary?.trim() || null,
      currentStage: "已创建项目",
    },
  });
}
