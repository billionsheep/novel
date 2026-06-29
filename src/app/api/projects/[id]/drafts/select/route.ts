import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { selectDraft } from "@/modules/planning/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();

  await selectDraft(
    id,
    String(formData.get("chapterPlanId") ?? ""),
    String(formData.get("draftId") ?? ""),
  );

  revalidatePath(`/projects/${id}/drafts`);
  revalidatePath(`/projects/${id}/exports`);
  return NextResponse.redirect(new URL(`/projects/${id}/drafts`, request.url));
}
