import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { updateDraftReviewStatus } from "@/modules/planning/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();

  await updateDraftReviewStatus({
    draftId: String(formData.get("draftId") ?? ""),
    reviewStatus: String(formData.get("reviewStatus") ?? "PENDING") as "APPROVED" | "REJECTED" | "PENDING",
  });

  revalidatePath(`/projects/${id}/drafts`);
  return NextResponse.redirect(new URL(`/projects/${id}/drafts`, request.url));
}
