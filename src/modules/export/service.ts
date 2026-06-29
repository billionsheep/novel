import { ExportProfileType, PublishRecordStatus } from "@prisma/client";
import { writeExportArtifact } from "../../lib/files";
import { prisma } from "../../lib/prisma";
import { sanitizeFileSegment } from "../../lib/utils";

type RenderInput = {
  project: {
    title: string;
    projectKey: string;
    targetPlatform: string;
  };
  chapter: {
    chapterNumber: number;
    title: string;
  };
  draft: {
    title: string;
    body: string;
    metadataJson: unknown;
  };
};

export const ExportProfile = {
  render(profile: ExportProfileType, input: RenderInput) {
    if (profile === ExportProfileType.GENERIC_MD) {
      return renderGenericMarkdown(input);
    }

    return renderFanqieText(input);
  },
};

export async function exportSelectedDraft(projectId: string, chapterPlanId: string) {
  const chapter = await prisma.chapterPlan.findFirst({
    where: {
      id: chapterPlanId,
      projectId,
    },
    include: {
      project: true,
      selectedDraft: true,
    },
  });

  if (!chapter?.selectedDraft) {
    throw new Error("当前章节还没有选中正式稿，无法导出");
  }

  const fileStem = `chapter-${String(chapter.chapterNumber).padStart(4, "0")}-${sanitizeFileSegment(
    chapter.selectedDraft.title || chapter.title,
  )}`;

  const input: RenderInput = {
    project: {
      title: chapter.project.title,
      projectKey: chapter.project.projectKey,
      targetPlatform: chapter.project.targetPlatform,
    },
    chapter: {
      chapterNumber: chapter.chapterNumber,
      title: chapter.title,
    },
    draft: {
      title: chapter.selectedDraft.title,
      body: chapter.selectedDraft.body,
      metadataJson: chapter.selectedDraft.metadataJson,
    },
  };

  const genericFileName = `${fileStem}.generic.md`;
  const fanqieFileName = `${fileStem}.fanqie.txt`;

  const genericPath = await writeExportArtifact(
    chapter.project.projectKey,
    genericFileName,
    ExportProfile.render(ExportProfileType.GENERIC_MD, input),
  );

  const fanqiePath = await writeExportArtifact(
    chapter.project.projectKey,
    fanqieFileName,
    ExportProfile.render(ExportProfileType.FANQIE_TXT, input),
  );

  const artifacts = await prisma.$transaction([
    prisma.exportArtifact.create({
      data: {
        projectId,
        chapterPlanId,
        draftId: chapter.selectedDraft.id,
        profile: ExportProfileType.GENERIC_MD,
        fileName: genericFileName,
        filePath: genericPath,
      },
    }),
    prisma.exportArtifact.create({
      data: {
        projectId,
        chapterPlanId,
        draftId: chapter.selectedDraft.id,
        profile: ExportProfileType.FANQIE_TXT,
        fileName: fanqieFileName,
        filePath: fanqiePath,
      },
    }),
    prisma.chapterPlan.update({
      where: { id: chapterPlanId },
      data: {
        status: "EXPORTED",
      },
    }),
  ]);

  return artifacts.slice(0, 2);
}

export async function recordPublish(input: {
  projectId: string;
  chapterPlanId: string;
  exportArtifactId?: string;
  platform: string;
  status: PublishRecordStatus;
  note?: string;
  resultUrl?: string;
  publishedAt?: Date | null;
}) {
  await prisma.chapterPlan.update({
    where: { id: input.chapterPlanId },
    data: {
      status: input.status === PublishRecordStatus.PUBLISHED ? "PUBLISHED" : "EXPORTED",
    },
  });

  return prisma.publishRecord.create({
    data: {
      projectId: input.projectId,
      chapterPlanId: input.chapterPlanId,
      exportArtifactId: input.exportArtifactId || null,
      platform: input.platform.trim() || "番茄",
      status: input.status,
      note: input.note?.trim() || null,
      resultUrl: input.resultUrl?.trim() || null,
      publishedAt: input.publishedAt ?? null,
    },
  });
}

function renderGenericMarkdown(input: RenderInput) {
  const metadata = parseMetadata(input.draft.metadataJson);
  return [
    `# ${input.draft.title || input.chapter.title}`,
    "",
    `- 项目：${input.project.title}`,
    `- 章节：第${input.chapter.chapterNumber}章`,
    `- 平台导出：${input.project.targetPlatform}`,
    metadata.blurb ? `- 章节简介：${metadata.blurb}` : "",
    metadata.tags.length > 0 ? `- 标签建议：${metadata.tags.join(" / ")}` : "",
    "",
    input.draft.body.trim(),
    "",
  ]
    .filter(Boolean)
    .join("\n");
}

function renderFanqieText(input: RenderInput) {
  return `${input.draft.title || input.chapter.title}\n\n${input.draft.body.trim()}\n`;
}

function parseMetadata(metadata: unknown) {
  if (!metadata || typeof metadata !== "object") {
    return {
      blurb: "",
      tags: [] as string[],
    };
  }

  const data = metadata as {
    blurb?: unknown;
    tags?: unknown;
  };

  return {
    blurb: typeof data.blurb === "string" ? data.blurb : "",
    tags: Array.isArray(data.tags) ? data.tags.filter((item): item is string => typeof item === "string") : [],
  };
}
