import { prisma } from "../../lib/prisma";

const MODEL_KEYS = {
  baseUrl: "model.baseUrl",
  apiKey: "model.apiKey",
  model: "model.name",
  temperature: "model.temperature",
  maxTokens: "model.maxTokens",
} as const;

export type ModelSettings = {
  baseUrl: string;
  apiKey: string;
  hasApiKey: boolean;
  isMockMode: boolean;
  isReady: boolean;
  model: string;
  temperature: number;
  maxTokens: number;
};

export const defaultModelSettings: ModelSettings = {
  baseUrl: "https://api.openai.com/v1",
  apiKey: "",
  hasApiKey: false,
  isMockMode: false,
  isReady: false,
  model: "gpt-4.1-mini",
  temperature: 0.9,
  maxTokens: 3200,
};

async function getSettingMap(keys: string[]) {
  const rows = await prisma.appSetting.findMany({
    where: {
      key: {
        in: keys,
      },
    },
  });

  return new Map(rows.map((row) => [row.key, row.value]));
}

export async function getModelSettings(): Promise<ModelSettings> {
  const values = await getSettingMap(Object.values(MODEL_KEYS));
  const apiKey = values.get(MODEL_KEYS.apiKey) ?? "";
  const temperature = Number(values.get(MODEL_KEYS.temperature) ?? defaultModelSettings.temperature);
  const maxTokens = Number(values.get(MODEL_KEYS.maxTokens) ?? defaultModelSettings.maxTokens);
  const baseUrl = values.get(MODEL_KEYS.baseUrl) ?? defaultModelSettings.baseUrl;
  const isMockMode = baseUrl.trim().toLowerCase() === "mock://local";
  const hasApiKey = Boolean(apiKey);

  return {
    baseUrl,
    apiKey,
    hasApiKey,
    isMockMode,
    isReady: isMockMode || hasApiKey,
    model: values.get(MODEL_KEYS.model) ?? defaultModelSettings.model,
    temperature: Number.isFinite(temperature) ? temperature : defaultModelSettings.temperature,
    maxTokens: Number.isFinite(maxTokens) ? maxTokens : defaultModelSettings.maxTokens,
  };
}

export async function saveModelSettings(input: {
  baseUrl: string;
  apiKey?: string;
  model: string;
  temperature: number;
  maxTokens: number;
}) {
  const current = await getModelSettings();
  const finalApiKey = input.apiKey?.trim() ? input.apiKey.trim() : current.apiKey;

  const updates = [
    { key: MODEL_KEYS.baseUrl, value: input.baseUrl.trim() || defaultModelSettings.baseUrl },
    { key: MODEL_KEYS.apiKey, value: finalApiKey },
    { key: MODEL_KEYS.model, value: input.model.trim() || defaultModelSettings.model },
    { key: MODEL_KEYS.temperature, value: String(input.temperature) },
    { key: MODEL_KEYS.maxTokens, value: String(input.maxTokens) },
  ];

  await prisma.$transaction(
    updates.map((entry) =>
      prisma.appSetting.upsert({
        where: { key: entry.key },
        update: { value: entry.value },
        create: entry,
      }),
    ),
  );
}
