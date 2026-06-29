import { StoryBibleKind } from "@prisma/client";
import { prisma } from "../../lib/prisma";

export async function createStoryBibleItem(input: {
  projectId: string;
  kind: StoryBibleKind;
  title: string;
  content: string;
}) {
  if (!input.title.trim() || !input.content.trim()) {
    throw new Error("设定标题和内容不能为空");
  }

  const latestItem = await prisma.storyBibleItem.findFirst({
    where: {
      projectId: input.projectId,
      kind: input.kind,
    },
    orderBy: {
      orderIndex: "desc",
    },
  });

  return prisma.storyBibleItem.create({
    data: {
      projectId: input.projectId,
      kind: input.kind,
      title: input.title.trim(),
      content: input.content.trim(),
      orderIndex: (latestItem?.orderIndex ?? 0) + 1,
    },
  });
}

export async function createCharacterCard(input: {
  projectId: string;
  name: string;
  role: string;
  profile: string;
  goal?: string;
  conflict?: string;
  notes?: string;
}) {
  if (!input.name.trim() || !input.role.trim() || !input.profile.trim()) {
    throw new Error("角色名称、定位和设定不能为空");
  }

  return prisma.characterCard.create({
    data: {
      projectId: input.projectId,
      name: input.name.trim(),
      role: input.role.trim(),
      profile: input.profile.trim(),
      goal: input.goal?.trim() || null,
      conflict: input.conflict?.trim() || null,
      notes: input.notes?.trim() || null,
    },
  });
}
