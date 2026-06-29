import { readFile } from "fs/promises";
import path from "path";

const promptRoot = path.join(process.cwd(), "prompts");

const systemPrompts = {
  topic_candidates:
    "你是网文选题策划编辑。你要给出可连载、可持续推进、适合长篇小说生产的候选题材。必须返回 JSON，不要夹带解释。",
  story_summary:
    "你是小说总编。请根据项目设定提炼一本书的主线、卖点和内容摘要。必须返回 JSON，不要夹带解释。",
  chapter_plan:
    "你是连载网文章纲编辑。请把长篇设定拆成稳定可写的章节卡。必须返回 JSON，不要夹带解释。",
  chapter_draft:
    "你是职业网文作者。请基于给定章纲输出可读的章节正文，文风直接、节奏快。必须返回 JSON，不要夹带解释。",
  chapter_metadata:
    "你是网文运营编辑。请为章节生成标题、简介和标签建议。必须返回 JSON，不要夹带解释。",
} as const;

export type PromptKey = keyof typeof systemPrompts;

export async function loadPromptTemplate(key: PromptKey) {
  const templatePath = path.join(promptRoot, `${key}.txt`);
  return readFile(templatePath, "utf8");
}

export function renderPromptTemplate(template: string, variables: Record<string, string | number>) {
  return template.replace(/{{\s*([a-zA-Z0-9_]+)\s*}}/g, (_, token: string) => {
    const value = variables[token];
    return value === undefined || value === null ? "" : String(value);
  });
}

export async function buildPrompt(key: PromptKey, variables: Record<string, string | number>) {
  const template = await loadPromptTemplate(key);

  return {
    promptKey: key,
    promptVersion: `${key}.txt`,
    systemPrompt: systemPrompts[key],
    userPrompt: renderPromptTemplate(template, variables),
  };
}
