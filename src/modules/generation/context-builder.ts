import { StoryBibleKind } from "@prisma/client";
import { prisma } from "../../lib/prisma";

export type BuiltContext = {
  projectId: string;
  projectTitle: string;
  genre: string;
  audience: string;
  targetPlatform: string;
  styleNotes: string;
  forbiddenRules: string;
  logline: string;
  summary: string;
  chosenTopic: string;
  characters: Array<{
    name: string;
    role: string;
    profile: string;
    goal: string;
    conflict: string;
    notes: string;
  }>;
  worldNotes: string[];
  terms: string[];
  tabooRules: string[];
  relationships: string[];
  styleSamples: string[];
  chapterPlan?: {
    id: string;
    chapterNumber: number;
    title: string;
    arcTitle: string;
    goal: string;
    conflict: string;
    requiredBeats: string;
    hook: string;
    targetWords: number;
  };
  previousSummaries: Array<{
    chapterNumber: number;
    summary: string;
  }>;
};

export class ContextBuilder {
  static async buildFor(_jobType: string, projectId: string, chapterPlanId?: string): Promise<BuiltContext> {
    const project = await prisma.novelProject.findUnique({
      where: { id: projectId },
      include: {
        chosenTopicCandidate: true,
        storyBibleItems: {
          orderBy: [{ kind: "asc" }, { orderIndex: "asc" }, { createdAt: "asc" }],
        },
        characterCards: {
          orderBy: { createdAt: "asc" },
        },
        chapterPlans: {
          orderBy: { chapterNumber: "asc" },
          include: {
            summary: true,
          },
        },
      },
    });

    if (!project) {
      throw new Error("项目不存在，无法组装上下文");
    }

    const currentChapter = chapterPlanId
      ? project.chapterPlans.find((chapter) => chapter.id === chapterPlanId)
      : undefined;

    const previousSummaries = currentChapter
      ? project.chapterPlans
          .filter((chapter) => chapter.chapterNumber < currentChapter.chapterNumber && chapter.summary)
          .slice(-2)
          .map((chapter) => ({
            chapterNumber: chapter.chapterNumber,
            summary: chapter.summary?.content ?? "",
          }))
      : [];

    const worldNotes = project.storyBibleItems
      .filter((item) => item.kind === StoryBibleKind.WORLD || item.kind === StoryBibleKind.NOTE)
      .map((item) => `${item.title}: ${item.content}`);

    const terms = project.storyBibleItems
      .filter((item) => item.kind === StoryBibleKind.TERM)
      .map((item) => `${item.title}: ${item.content}`);

    const tabooRules = project.storyBibleItems
      .filter((item) => item.kind === StoryBibleKind.TABOO)
      .map((item) => `${item.title}: ${item.content}`);

    const relationships = project.storyBibleItems
      .filter((item) => item.kind === StoryBibleKind.RELATIONSHIP)
      .map((item) => `${item.title}: ${item.content}`);

    const styleSamples = project.storyBibleItems
      .filter((item) => item.kind === StoryBibleKind.STYLE_SAMPLE)
      .map((item) => `${item.title}: ${item.content}`);

    return {
      projectId: project.id,
      projectTitle: project.title,
      genre: project.genre,
      audience: project.audience ?? "泛网文读者",
      targetPlatform: project.targetPlatform,
      styleNotes: project.styleNotes ?? "",
      forbiddenRules: project.forbiddenRules ?? "",
      logline: project.logline ?? "",
      summary: project.summary ?? "",
      chosenTopic: project.chosenTopicCandidate
        ? `${project.chosenTopicCandidate.title}｜${project.chosenTopicCandidate.hook}`
        : "",
      characters: project.characterCards.map((character) => ({
        name: character.name,
        role: character.role,
        profile: character.profile,
        goal: character.goal ?? "",
        conflict: character.conflict ?? "",
        notes: character.notes ?? "",
      })),
      worldNotes,
      terms,
      tabooRules,
      relationships,
      styleSamples,
      chapterPlan: currentChapter
        ? {
            id: currentChapter.id,
            chapterNumber: currentChapter.chapterNumber,
            title: currentChapter.title,
            arcTitle: currentChapter.arcTitle ?? "",
            goal: currentChapter.goal,
            conflict: currentChapter.conflict,
            requiredBeats: currentChapter.requiredBeats,
            hook: currentChapter.hook,
            targetWords: currentChapter.targetWords,
          }
        : undefined,
      previousSummaries,
    };
  }
}

export function formatContextForPrompt(context: BuiltContext) {
  const characterBlock =
    context.characters.length > 0
      ? context.characters
          .map(
            (character) =>
              `- ${character.name}｜角色: ${character.role}｜设定: ${character.profile}｜目标: ${character.goal}｜冲突: ${character.conflict}｜备注: ${character.notes}`,
          )
          .join("\n")
      : "- 暂无角色卡";

  const list = (items: string[]) => (items.length > 0 ? items.map((item) => `- ${item}`).join("\n") : "- 暂无");

  const currentChapter = context.chapterPlan
    ? [
        `当前章节: 第${context.chapterPlan.chapterNumber}章 ${context.chapterPlan.title}`,
        `卷标题: ${context.chapterPlan.arcTitle || "待定"}`,
        `章节目标: ${context.chapterPlan.goal}`,
        `核心冲突: ${context.chapterPlan.conflict}`,
        `必须出现的信息: ${context.chapterPlan.requiredBeats}`,
        `结尾钩子: ${context.chapterPlan.hook}`,
        `目标字数: ${context.chapterPlan.targetWords}`,
      ].join("\n")
    : "当前章节: 暂无";

  const previousChapterBlock =
    context.previousSummaries.length > 0
      ? context.previousSummaries
          .map((item) => `- 第${item.chapterNumber}章摘要: ${item.summary}`)
          .join("\n")
      : "- 暂无前情摘要";

  return [
    `项目名: ${context.projectTitle}`,
    `题材: ${context.genre}`,
    `读者定位: ${context.audience}`,
    `目标平台: ${context.targetPlatform}`,
    `项目一句话: ${context.logline || context.chosenTopic || "待补充"}`,
    `项目摘要: ${context.summary || "待补充"}`,
    `风格要求: ${context.styleNotes || "待补充"}`,
    `禁区规则: ${context.forbiddenRules || "无"}`,
    "",
    "角色卡:",
    characterBlock,
    "",
    "世界观与补充设定:",
    list(context.worldNotes),
    "",
    "术语表:",
    list(context.terms),
    "",
    "禁忌与风险提醒:",
    list(context.tabooRules),
    "",
    "关系设定:",
    list(context.relationships),
    "",
    "风格样例:",
    list(context.styleSamples),
    "",
    currentChapter,
    "",
    "最近前情摘要:",
    previousChapterBlock,
  ].join("\n");
}
