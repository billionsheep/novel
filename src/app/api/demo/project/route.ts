import { NextResponse } from "next/server";

import { createDemoProject } from "@/modules/demo/service";

export async function POST(request: Request) {
  const demo = await createDemoProject();
  const target = new URL(`/projects/${demo.projectId}`, request.url);
  return NextResponse.redirect(target, { status: 303 });
}
