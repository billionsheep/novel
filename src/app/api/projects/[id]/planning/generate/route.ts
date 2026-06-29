import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { asInt } from "@/lib/utils";
import { queueChapterPlanGeneration } from "@/modules/planning/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();

  await queueChapterPlanGeneration(
    id,
    asInt(formData.get("startChapter"), 1),
    asInt(formData.get("count"), 3),
  );

  revalidatePath(`/projects/${id}/planning`);
  return NextResponse.redirect(new URL(`/projects/${id}/planning`, request.url));
}
