import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { adoptTopicCandidate } from "@/modules/topics/service";

export async function POST(request: Request) {
  const formData = await request.formData();
  const candidateId = String(formData.get("candidateId") ?? "");
  const project = await adoptTopicCandidate(candidateId);

  revalidatePath("/topics");
  revalidatePath("/projects");

  return NextResponse.redirect(new URL(`/projects/${project.id}`, request.url));
}
