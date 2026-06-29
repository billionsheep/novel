import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { StoryBibleKind } from "@prisma/client";
import { createCharacterCard, createStoryBibleItem } from "@/modules/story-bible/service";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const formData = await request.formData();
  const mode = String(formData.get("mode") ?? "item");

  if (mode === "character") {
    await createCharacterCard({
      projectId: id,
      name: String(formData.get("name") ?? ""),
      role: String(formData.get("role") ?? ""),
      profile: String(formData.get("profile") ?? ""),
      goal: String(formData.get("goal") ?? ""),
      conflict: String(formData.get("conflict") ?? ""),
      notes: String(formData.get("notes") ?? ""),
    });
  } else {
    await createStoryBibleItem({
      projectId: id,
      kind: String(formData.get("kind") ?? StoryBibleKind.WORLD) as StoryBibleKind,
      title: String(formData.get("title") ?? ""),
      content: String(formData.get("content") ?? ""),
    });
  }

  revalidatePath(`/projects/${id}/bible`);
  return NextResponse.redirect(new URL(`/projects/${id}/bible`, request.url));
}
