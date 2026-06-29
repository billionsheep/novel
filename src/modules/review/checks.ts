import { CharacterCard, ChapterDraft, NovelProject, StoryBibleItem, StoryBibleKind } from "@prisma/client";
import { splitMultiline } from "../../lib/utils";

export type DraftCheckReport = {
  characterCount: number;
  paragraphCount: number;
  forbiddenWordHits: string[];
  duplicateParagraphs: string[];
  missingPrimaryCharacters: string[];
  suggestions: string[];
};

export function buildDraftCheckReport(input: {
  project: NovelProject;
  draft: ChapterDraft;
  characters: CharacterCard[];
  storyBibleItems: StoryBibleItem[];
}): DraftCheckReport {
  const paragraphs = input.draft.body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const duplicateParagraphs = findDuplicateParagraphs(paragraphs);
  const forbiddenWordHits = collectForbiddenWordHits(input.project, input.storyBibleItems, input.draft.body);
  const missingPrimaryCharacters = input.characters
    .slice(0, 3)
    .map((character) => character.name)
    .filter((name) => !input.draft.body.includes(name));

  const suggestions = [
    input.draft.body.length < 1800 ? "字数偏短，可以补一段冲突或收尾钩子。" : "",
    duplicateParagraphs.length > 0 ? "存在重复段落，建议精修去重。" : "",
    forbiddenWordHits.length > 0 ? "命中禁用词或风险词，发布前请人工检查。" : "",
    missingPrimaryCharacters.length > 0 ? "主角色命中不足，可能存在设定漂移。" : "",
  ].filter(Boolean);

  return {
    characterCount: input.draft.body.length,
    paragraphCount: paragraphs.length,
    forbiddenWordHits,
    duplicateParagraphs,
    missingPrimaryCharacters,
    suggestions,
  };
}

function collectForbiddenWordHits(
  project: NovelProject,
  storyBibleItems: StoryBibleItem[],
  body: string,
) {
  const projectWords = splitMultiline(project.forbiddenRules);
  const tabooWords = storyBibleItems
    .filter((item) => item.kind === StoryBibleKind.TABOO)
    .flatMap((item) => splitMultiline(item.content));

  const seen = new Set<string>();
  const hits: string[] = [];

  for (const token of [...projectWords, ...tabooWords]) {
    if (!token || seen.has(token)) {
      continue;
    }

    seen.add(token);
    if (body.includes(token)) {
      hits.push(token);
    }
  }

  return hits;
}

function findDuplicateParagraphs(paragraphs: string[]) {
  const counter = new Map<string, number>();
  for (const paragraph of paragraphs) {
    counter.set(paragraph, (counter.get(paragraph) ?? 0) + 1);
  }

  return [...counter.entries()]
    .filter(([, count]) => count > 1)
    .map(([paragraph]) => paragraph.slice(0, 80));
}
