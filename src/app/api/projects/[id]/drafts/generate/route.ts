import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { queueChapterDraftGeneration } from "@/modules/planning/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();
  const chapterPlanId = String(formData.get("chapterPlanId") ?? "");

  await queueChapterDraftGeneration(id, chapterPlanId);

  revalidatePath(`/projects/${id}/drafts`);
  return NextResponse.redirect(new URL(`/projects/${id}/drafts`, request.url));
}
