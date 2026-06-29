import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { queueChapterMetadataGeneration } from "@/modules/planning/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();

  await queueChapterMetadataGeneration(
    id,
    String(formData.get("chapterPlanId") ?? ""),
    String(formData.get("draftId") ?? "") || undefined,
  );

  revalidatePath(`/projects/${id}/drafts`);
  return NextResponse.redirect(new URL(`/projects/${id}/drafts`, request.url));
}
