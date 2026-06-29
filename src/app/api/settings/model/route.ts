import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { asInt } from "@/lib/utils";
import { saveModelSettings } from "@/modules/settings/service";

export async function POST(request: Request) {
  const formData = await request.formData();

  await saveModelSettings({
    baseUrl: String(formData.get("baseUrl") ?? ""),
    apiKey: String(formData.get("apiKey") ?? ""),
    model: String(formData.get("model") ?? ""),
    temperature: Number(formData.get("temperature") ?? "0.9"),
    maxTokens: asInt(formData.get("maxTokens"), 3200),
  });

  revalidatePath("/settings/model");
  return NextResponse.redirect(new URL("/settings/model", request.url));
}
