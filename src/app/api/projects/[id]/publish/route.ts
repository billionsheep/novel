import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { PublishRecordStatus } from "@prisma/client";
import { recordPublish } from "@/modules/export/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();
  const publishedAtRaw = String(formData.get("publishedAt") ?? "").trim();

  await recordPublish({
    projectId: id,
    chapterPlanId: String(formData.get("chapterPlanId") ?? ""),
    exportArtifactId: String(formData.get("exportArtifactId") ?? "") || undefined,
    platform: String(formData.get("platform") ?? "番茄"),
    status: String(formData.get("status") ?? PublishRecordStatus.PUBLISHED) as PublishRecordStatus,
    note: String(formData.get("note") ?? ""),
    resultUrl: String(formData.get("resultUrl") ?? ""),
    publishedAt: publishedAtRaw ? new Date(publishedAtRaw) : null,
  });

  revalidatePath(`/projects/${id}/exports`);
  revalidatePath(`/projects/${id}`);
  return NextResponse.redirect(new URL(`/projects/${id}/exports`, request.url));
}
