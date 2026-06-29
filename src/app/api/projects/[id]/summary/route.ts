import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { queueStorySummaryGeneration } from "@/modules/planning/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  await queueStorySummaryGeneration(id);

  revalidatePath(`/projects/${id}`);
  return NextResponse.redirect(new URL(`/projects/${id}`, request.url));
}
