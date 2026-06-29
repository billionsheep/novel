import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { asInt } from "@/lib/utils";
import { createProject } from "@/modules/projects/service";

export async function POST(request: Request) {
  const formData = await request.formData();
  const project = await createProject({
    title: String(formData.get("title") ?? ""),
    genre: String(formData.get("genre") ?? ""),
    audience: String(formData.get("audience") ?? ""),
    targetPlatform: String(formData.get("targetPlatform") ?? "番茄"),
    styleNotes: String(formData.get("styleNotes") ?? ""),
    forbiddenRules: String(formData.get("forbiddenRules") ?? ""),
    targetWords: asInt(formData.get("targetWords"), 500000),
  });

  revalidatePath("/projects");
  return NextResponse.redirect(new URL(`/projects/${project.id}`, request.url));
}
