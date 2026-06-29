import { z } from "zod";

import { getModelSettings } from "../settings/service";
import { buildMockModelResponse, isMockBaseUrl } from "./mock-model";

const completionSchema = z.object({
  choices: z.array(
    z.object({
      message: z.object({
        content: z.union([
          z.string(),
          z.array(
            z.object({
              type: z.string().optional(),
              text: z.string().optional(),
            }),
          ),
        ]),
      }),
    }),
  ),
  usage: z
    .object({
      prompt_tokens: z.number().optional(),
      completion_tokens: z.number().optional(),
    })
    .optional(),
  model: z.string().optional(),
  error: z
    .object({
      message: z.string().optional(),
    })
    .optional(),
});

export type ModelRequestInput = {
  systemPrompt: string;
  userPrompt: string;
  promptKey: string;
  promptVersion: string;
  temperature?: number;
  maxTokens?: number;
  forceJson?: boolean;
};

export type ModelTextResult = {
  modelName: string;
  text: string;
  promptTokens: number | null;
  completionTokens: number | null;
  estimatedCostUsd: number;
  rawResponse: unknown;
  promptKey: string;
  promptVersion: string;
};

export type ModelJsonResult<T> = ModelTextResult & {
  data: T;
};

export class ModelClient {
  static async create() {
    const settings = await getModelSettings();

    if (!settings.isMockMode && !settings.apiKey) {
      throw new Error("请先在 /settings/model 配置可用的 API Key。");
    }

    return new ModelClient(settings);
  }

  constructor(
    private readonly settings: Awaited<ReturnType<typeof getModelSettings>>,
  ) {}

  async generateText(input: ModelRequestInput): Promise<ModelTextResult> {
    if (isMockBaseUrl(this.settings.baseUrl)) {
      return buildMockModelResponse(this.settings, input);
    }

    const response = await fetch(`${this.settings.baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.settings.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.settings.model,
        temperature: input.temperature ?? this.settings.temperature,
        max_tokens: input.maxTokens ?? this.settings.maxTokens,
        response_format: input.forceJson ? { type: "json_object" } : undefined,
        messages: [
          { role: "system", content: input.systemPrompt },
          { role: "user", content: input.userPrompt },
        ],
      }),
    });

    const rawJson = await response.json();
    const parsed = completionSchema.parse(rawJson);

    if (!response.ok) {
      throw new Error(parsed.error?.message ?? "模型调用失败");
    }

    const content = parsed.choices[0]?.message?.content;
    const text = extractContentText(content);

    return {
      modelName: parsed.model ?? this.settings.model,
      text,
      promptTokens: parsed.usage?.prompt_tokens ?? null,
      completionTokens: parsed.usage?.completion_tokens ?? null,
      estimatedCostUsd: 0,
      rawResponse: rawJson,
      promptKey: input.promptKey,
      promptVersion: input.promptVersion,
    };
  }

  async generateJson<T>(schema: z.ZodType<T>, input: ModelRequestInput): Promise<ModelJsonResult<T>> {
    const result = await this.generateText({
      ...input,
      forceJson: true,
    });

    const parsed = schema.parse(extractJsonPayload(result.text));

    return {
      ...result,
      data: parsed,
    };
  }
}

function extractContentText(
  content: string | Array<{ type?: string; text?: string }> | undefined,
) {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content.map((entry) => entry.text ?? "").join("");
  }

  return "";
}

function extractJsonPayload(input: string) {
  try {
    return JSON.parse(input);
  } catch {
    const match = input.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!match) {
      throw new Error("模型返回的 JSON 无法解析");
    }

    return JSON.parse(match[0]);
  }
}
