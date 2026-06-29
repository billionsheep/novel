import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { asInt } from "@/lib/utils";
import { queueTopicCandidateGeneration } from "@/modules/topics/service";

export async function POST(request: Request) {
  const formData = await request.formData();
  const seedText = String(formData.get("seedText") ?? "").trim();
  const batchSize = asInt(formData.get("batchSize"), 5);

  await queueTopicCandidateGeneration(seedText, batchSize);
  revalidatePath("/topics");

  return NextResponse.redirect(new URL("/topics", request.url));
}
