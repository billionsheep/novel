import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { exportSelectedDraft } from "@/modules/export/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();

  await exportSelectedDraft(id, String(formData.get("chapterPlanId") ?? ""));

  revalidatePath(`/projects/${id}/exports`);
  return NextResponse.redirect(new URL(`/projects/${id}/exports`, request.url));
}
