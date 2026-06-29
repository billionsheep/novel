import { NextResponse } from "next/server";

import { retryGenerationJob } from "@/modules/generation/job-service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  await retryGenerationJob(id);

  const referer = request.headers.get("referer");
  return NextResponse.redirect(referer ? new URL(referer) : new URL("/topics", request.url), {
    status: 303,
  });
}
