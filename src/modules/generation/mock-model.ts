import type { ModelSettings } from "../settings/service";
import type { ModelRequestInput, ModelTextResult } from "./model-client";

const draftVariantMap = new Map<string, number>();

export function isMockBaseUrl(baseUrl: string) {
  return baseUrl.trim().toLowerCase() === "mock://local";
}

export function buildMockModelResponse(
  settings: ModelSettings,
  input: ModelRequestInput,
): ModelTextResult {
  const payload = buildMockPayload(input);
  const text = typeof payload === "string" ? payload : JSON.stringify(payload, null, 2);
  const promptTokens = estimateTokens(`${input.systemPrompt}\n${input.userPrompt}`);
  const completionTokens = estimateTokens(text);

  return {
    modelName: settings.model || "mock-serial-novelist",
    text,
    promptTokens,
    completionTokens,
    estimatedCostUsd: 0,
    rawResponse: {
      id: `mock-${Date.now()}`,
      object: "chat.completion",
      created: Math.floor(Date.now() / 1000),
      model: settings.model || "mock-serial-novelist",
      choices: [
        {
          index: 0,
          message: {
            role: "assistant",
            content: text,
          },
        },
      ],
      usage: {
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
      },
      provider: "mock://local",
    },
    promptKey: input.promptKey,
    promptVersion: input.promptVersion,
  };
}

function buildMockPayload(input: ModelRequestInput) {
  switch (input.promptKey) {
    case "topic_candidates":
      return buildTopicCandidatesPayload(input.userPrompt);
    case "story_summary":
      return buildStorySummaryPayload(input.userPrompt);
    case "chapter_plan":
      return buildChapterPlanPayload(input.userPrompt);
    case "chapter_draft":
      return buildChapterDraftPayload(input.userPrompt);
    case "chapter_metadata":
      return buildChapterMetadataPayload(input.userPrompt);
    default:
      return {
        ok: true,
      };
  }
}

function buildTopicCandidatesPayload(prompt: string) {
  const seedText = extractBlockAfter(prompt, "选题种子：") || "都市逆袭，主角突然获得一种危险能力。";
  const batchSize = parseInt(extractMatch(prompt, /生成\s+(\d+)\s+个/), 10) || 5;
  const genre = inferGenre(seedText);
  const protagonistRole = inferProtagonistRole(seedText);
  const powerName = inferPowerName(seedText);
  const thematicCore = inferCorePhrase(seedText);

  const titleTemplates = [
    `夜班${powerName}师`,
    `我能听见${thematicCore}`,
    `${thematicCore}处理人`,
    `凌晨三点，${powerName}又响了`,
    `${powerName}只在夜里生效`,
    `谁在对我${thematicCore}`,
    `我靠${powerName}拆穿全城`,
    `${thematicCore}档案馆`,
  ];

  const hookTemplates = [
    `主角${protagonistRole}意外拥有“${powerName}”，每次有人试图掩盖真相，他都能先一步听见失控的回声。`,
    `一个只想混口饭吃的${protagonistRole}，被“${powerName}”强行拖进越来越危险的灰色交易链。`,
    `能力不是外挂，而是一把会反噬自己的刀，主角必须靠它先活下来，再把局面翻过来。`,
    `每拆穿一次假话，主角就更接近核心黑幕，也更容易被真正的幕后人盯上。`,
  ];

  const conflictTemplates = [
    `主角第一次靠“${powerName}”救下一个人后，立刻被卷进一条和${thematicCore}有关的地下利益链。`,
    `能力让主角看见别人想埋掉的东西，但也让他成为最不该知道真相的人。`,
    `越靠近真相，主角就越分不清谁在利用他、谁又真的想把他从局里捞出去。`,
    `主角既要保住普通生活，又要在越来越凶险的反扑里证明自己看到的东西是真的。`,
  ];

  const riskTemplates = [
    `注意别把“${powerName}”写成万能挂，保留误判和反噬成本。`,
    "前 3 章必须直接给出爆点，不要让设定解释压住冲突。",
    "中段要持续扩展对手层级，否则容易变成单线查案。",
    "避免主角只靠嘴炮推进，最好给他稳定的职业场景与行动抓手。",
  ];

  const candidates = Array.from({ length: batchSize }, (_, index) => ({
    title: titleTemplates[index % titleTemplates.length],
    genre,
    hook: hookTemplates[index % hookTemplates.length],
    protagonist: `${protagonistRole}，被迫学会在失控能力与现实夹缝里活下来`,
    conflict: conflictTemplates[index % conflictTemplates.length],
    riskNote: riskTemplates[index % riskTemplates.length],
    score: Math.max(72, 92 - index * 3),
  }));

  return {
    candidates,
  };
}

function buildStorySummaryPayload(prompt: string) {
  const projectTitle = extractContextLine(prompt, "项目名") || "未命名项目";
  const genre = extractContextLine(prompt, "题材") || "都市成长 / 爽文";
  const logline =
    extractContextLine(prompt, "项目一句话") ||
    `${projectTitle}里，一个普通人被迫带着危险能力往更大的局里走。`;
  const protagonist = extractFirstCharacterName(prompt) || "主角";

  return {
    logline,
    summary: `${protagonist}原本只想把日子过下去，却因为一次突发事件被卷进一条比表面更深的利益链。` +
      `故事前段以强冲突开局，让他在最短时间内发现能力与现实代价，随后通过连续章节不断抬高对手层级，把个人求生、职业压力和更大的城市灰色秩序缠在一起。` +
      `中段重点不是单纯破案，而是让${protagonist}在一次次选择里完成身份升级，从被动卷入变成主动出击。` +
      `后续可持续扩展角色关系、资金链、幕后组织和反制升级，保证这本 ${genre} 长篇既能持续拆章，也能稳定制造每章钩子。`,
    audienceAngle: "主角不是圣人型，而是会先保命、再翻盘的行动派，适合快节奏追更读者。",
  };
}

function buildChapterPlanPayload(prompt: string) {
  const startChapter = parseInt(extractMatch(prompt, /从第\s+(\d+)\s+章开始/), 10) || 1;
  const count = parseInt(extractMatch(prompt, /规划连续\s+(\d+)\s+章/), 10) || 3;
  const protagonist = extractFirstCharacterName(prompt) || "主角";

  const arcTitles = ["第一道裂口", "灰线浮出", "反扑开始", "局中局"];
  const titlePool = [
    "第一道异常回声",
    "没有记录的病房",
    "被删除的监控",
    "第二个求助者",
    "电话那头的人知道你",
    "最安全的人先说了谎",
    "一张没写完的名单",
    "对方终于开始反扑",
    "不能交出去的证据",
    "把局翻过来的人",
  ];

  const chapters = Array.from({ length: count }, (_, offset) => {
    const chapterNumber = startChapter + offset;
    const seed = titlePool[(chapterNumber - 1) % titlePool.length];
    return {
      chapterNumber,
      title: seed,
      arcTitle: arcTitles[Math.floor((chapterNumber - 1) / 3)] ?? arcTitles[arcTitles.length - 1],
      goal: `让${protagonist}在本章拿到一个更扎实的线索，并主动把局面再往前推一步。`,
      conflict: `${protagonist}以为自己已经接近真相，但真正的阻力来自更高一层的人和更近一层的背叛。`,
      requiredBeats: `开场立即抛出新信息；${protagonist}做出行动选择；对手给出反制；章末留下更危险的入口。`,
      hook: `${protagonist}意识到，眼前这条线索不是终点，而是有人故意留给他的下一层陷阱。`,
      targetWords: 2400 + (offset % 2) * 200,
    };
  });

  return {
    chapters,
  };
}

function buildChapterDraftPayload(prompt: string) {
  const chapterTitle = extractLine(prompt, "当前章节标题") || "第一章";
  const chapterGoal = extractLine(prompt, "当前章节目标") || "推进主线";
  const chapterConflict = extractLine(prompt, "当前章节冲突") || "主角发现事情并不简单";
  const chapterHook = extractLine(prompt, "当前章节钩子") || "更大的危险在后面";
  const protagonist = extractFirstCharacterName(prompt) || "主角";
  const partner = extractSecondCharacterName(prompt);
  const variant = nextDraftVariant(chapterTitle);

  const openings = [
    `凌晨的灯光像被水泡过一遍，${protagonist}刚想喘口气，麻烦就自己撞进门来了。`,
    `值班室的秒针走得又钝又慢，${protagonist}却知道，今晚不会像表面看上去那么安静。`,
    `如果不是那一声异样的回响，${protagonist}本来只会把这件事当成普通夜班里的又一单烂摊子。`,
  ];

  const paragraphOne = openings[(variant - 1) % openings.length];
  const paragraphTwo = `他先想到的不是英雄救人，而是怎么别把自己搭进去。可眼前的人和事偏偏不给他退路，${chapterGoal}很快就从“能不能做”变成了“现在必须做”。`;
  const paragraphThree = `${chapterConflict}。每往前走一步，现场就多露出一块新的裂口，像有人故意把最关键的部分埋在日常琐碎里，只等他自己伸手去掀。`;
  const paragraphFour = partner
    ? `${partner}出现得并不算及时，却刚好把局面往更麻烦的方向推了一把。两个人一个想立刻拆开真相，一个更清楚现在任何一脚踩错都会出事，场面瞬间绷紧。`
    : `${protagonist}没有帮手，只能一边试探、一边把零散信息往脑子里拼。真正可怕的不是眼前的人，而是所有人都像提前排练过一样，说着几乎一模一样的话。`;
  const paragraphFive = `事情最要命的地方，是每个细节都在提醒${protagonist}这不是普通冲突。有人在遮掩，有人在拖时间，还有人已经开始反过来观察他，想知道他到底看见了多少。`;
  const paragraphSix = `${protagonist}最终还是把那一步踏了出去。不是因为他突然高尚，而是他很清楚，一旦现在把头低下去，后面所有代价都会更贵。`;
  const paragraphSeven = `等到他把最关键的线索捏在手里时，真正的寒意才顺着脊背一点点爬上来。因为${chapterHook}。那不是结局，而是有人正式向他亮明了牌。`;
  const paragraphEight = `门外的风声和走廊里的脚步声一起压过来，${protagonist}抬头看向黑下去一半的灯，第一次真正明白，自己已经没有办法只做一个旁观者。`;

  return {
    title: variant === 1 ? chapterTitle : `${chapterTitle}·改写版${variant}`,
    body: [
      paragraphOne,
      paragraphTwo,
      paragraphThree,
      paragraphFour,
      paragraphFive,
      paragraphSix,
      paragraphSeven,
      paragraphEight,
    ].join("\n\n"),
    summary: `${protagonist}在《${chapterTitle}》里被迫把局面往前推了一步，也因此踩进了更危险的一层真相。`,
  };
}

function buildChapterMetadataPayload(prompt: string) {
  const chapterTitle = extractLine(prompt, "章节标题") || "未命名章节";
  const genre = extractContextLine(prompt, "题材") || "都市爽文";
  const preview = extractBlockAfter(prompt, "章节正文片段：");

  return {
    title: `${chapterTitle}：别让他先看见真相`,
    blurb: `本章里，主角在看似普通的场景里摸到真正危险的线索，越往前走越发现自己已经被人盯上。` +
      `从第一次试探到最后的钩子反转，节奏会比表面更紧，适合直接接下一章追读。`,
    tags: buildTagsFromGenre(genre, preview),
  };
}

function buildTagsFromGenre(genre: string, preview: string) {
  const baseTags = ["连载", "快节奏"];

  if (/都市|夜班|打工|医院/.test(`${genre} ${preview}`)) {
    baseTags.unshift("都市");
  }
  if (/悬疑|真相|监控|线索|回声|谎/.test(`${genre} ${preview}`)) {
    baseTags.unshift("悬疑");
  }
  if (/能力|异能|回声|读心|谎音/.test(`${genre} ${preview}`)) {
    baseTags.unshift("异能");
  }
  if (/逆袭|翻盘|爽/.test(`${genre} ${preview}`)) {
    baseTags.unshift("逆袭");
  }

  return [...new Set(baseTags)].slice(0, 5);
}

function inferGenre(seedText: string) {
  if (/修仙|宗门|灵气|飞升/.test(seedText)) {
    return "修仙成长 / 爽文 / 长线升级";
  }
  if (/悬疑|案件|真相|医院|夜班|谎/.test(seedText)) {
    return "都市异能 / 轻悬疑 / 爽文";
  }
  if (/重生|逆袭|翻盘/.test(seedText)) {
    return "都市逆袭 / 成长 / 爽文";
  }
  return "都市成长 / 轻脑洞 / 爽文";
}

function inferProtagonistRole(seedText: string) {
  if (/夜班|医院|调解/.test(seedText)) {
    return "夜班处理员";
  }
  if (/记者|媒体/.test(seedText)) {
    return "调查记者";
  }
  if (/律师|法/.test(seedText)) {
    return "底层律师";
  }
  return "底层打工人";
}

function inferPowerName(seedText: string) {
  if (/谎|真假|识别/.test(seedText)) {
    return "谎音";
  }
  if (/记忆|回溯/.test(seedText)) {
    return "回溯";
  }
  if (/梦|预知/.test(seedText)) {
    return "预兆";
  }
  return "异响";
}

function inferCorePhrase(seedText: string) {
  if (/谎|真假/.test(seedText)) {
    return "谎言";
  }
  if (/逆袭|翻盘/.test(seedText)) {
    return "翻盘";
  }
  if (/调查|案件|真相/.test(seedText)) {
    return "真相";
  }
  return "异常";
}

function extractBlockAfter(prompt: string, heading: string) {
  const index = prompt.indexOf(heading);
  if (index < 0) {
    return "";
  }

  return prompt.slice(index + heading.length).trim();
}

function extractContextLine(prompt: string, label: string) {
  return extractLine(prompt, label);
}

function extractLine(prompt: string, label: string) {
  const escaped = escapeRegExp(label);
  const match = prompt.match(new RegExp(`${escaped}\\s*[：:]\\s*(.+)`));
  return match?.[1]?.trim() ?? "";
}

function extractMatch(prompt: string, pattern: RegExp) {
  return prompt.match(pattern)?.[1] ?? "";
}

function extractFirstCharacterName(prompt: string) {
  const section = sliceBetween(prompt, "角色卡:", "世界观与补充设定:");
  const match = section.match(/-\s*([^｜\n]+)/);
  return match?.[1]?.trim() ?? "";
}

function extractSecondCharacterName(prompt: string) {
  const section = sliceBetween(prompt, "角色卡:", "世界观与补充设定:");
  const matches = [...section.matchAll(/-\s*([^｜\n]+)/g)];
  return matches[1]?.[1]?.trim() ?? "";
}

function sliceBetween(prompt: string, startToken: string, endToken: string) {
  const start = prompt.indexOf(startToken);
  if (start < 0) {
    return "";
  }

  const end = prompt.indexOf(endToken, start + startToken.length);
  if (end < 0) {
    return prompt.slice(start + startToken.length);
  }

  return prompt.slice(start + startToken.length, end);
}

function nextDraftVariant(chapterTitle: string) {
  const current = draftVariantMap.get(chapterTitle) ?? 0;
  const next = current + 1;
  draftVariantMap.set(chapterTitle, next);
  return next;
}

function estimateTokens(text: string) {
  return Math.max(1, Math.ceil(text.length / 3));
}

function escapeRegExp(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
