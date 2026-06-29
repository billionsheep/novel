import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { asInt } from "@/lib/utils";
import { saveChapterPlan } from "@/modules/planning/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();

  await saveChapterPlan({
    projectId: id,
    planId: String(formData.get("planId") ?? "") || undefined,
    chapterNumber: asInt(formData.get("chapterNumber"), 1),
    title: String(formData.get("title") ?? ""),
    arcTitle: String(formData.get("arcTitle") ?? ""),
    goal: String(formData.get("goal") ?? ""),
    conflict: String(formData.get("conflict") ?? ""),
    requiredBeats: String(formData.get("requiredBeats") ?? ""),
    hook: String(formData.get("hook") ?? ""),
    targetWords: asInt(formData.get("targetWords"), 2500),
  });

  revalidatePath(`/projects/${id}/planning`);
  return NextResponse.redirect(new URL(`/projects/${id}/planning`, request.url));
}
