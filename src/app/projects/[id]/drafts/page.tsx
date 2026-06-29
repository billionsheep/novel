import { prisma } from "@/lib/prisma";
import { formatDateTime, formatEnumLabel } from "@/lib/utils";
import { buildDraftCheckReport } from "@/modules/review/checks";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DraftsPage({ params }: PageProps) {
  const { id } = await params;
  const project = await prisma.novelProject.findUniqueOrThrow({
    where: { id },
    include: {
      characterCards: true,
      storyBibleItems: true,
      chapterPlans: {
        orderBy: { chapterNumber: "asc" },
        include: {
          selectedDraft: true,
          drafts: {
            orderBy: { version: "desc" },
          },
        },
      },
    },
  });

  return (
    <div className="stack">
      {project.chapterPlans.length === 0 ? (
        <section className="card">
          <p className="section-title">还没有章节计划</p>
          <p className="muted">先去章纲页生成或手工补一章，再回来出正文。</p>
        </section>
      ) : (
        project.chapterPlans.map((plan) => (
          <section key={plan.id} className="card stack">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <p className="section-title">第 {plan.chapterNumber} 章 · {plan.title}</p>
                <p className="muted">{plan.goal}</p>
              </div>
              <span className="pill">{formatEnumLabel(plan.status)}</span>
            </div>

            <div className="row">
              <form action={`/api/projects/${id}/drafts/generate`} method="post">
                <input type="hidden" name="chapterPlanId" value={plan.id} />
                <button className="button" type="submit">生成新草稿版本</button>
              </form>
              {plan.selectedDraftId ? (
                <form action={`/api/projects/${id}/drafts/metadata`} method="post">
                  <input type="hidden" name="chapterPlanId" value={plan.id} />
                  <input type="hidden" name="draftId" value={plan.selectedDraftId} />
                  <button className="button secondary" type="submit">为正式稿生成元信息</button>
                </form>
              ) : null}
            </div>

            {plan.drafts.length === 0 ? (
              <p className="muted">这个章节还没有正文草稿。</p>
            ) : (
              plan.drafts.map((draft) => {
                const report = buildDraftCheckReport({
                  project,
                  draft,
                  characters: project.characterCards,
                  storyBibleItems: project.storyBibleItems,
                });
                const metadata =
                  draft.metadataJson && typeof draft.metadataJson === "object"
                    ? (draft.metadataJson as { blurb?: string; tags?: string[] })
                    : undefined;

                return (
                  <div key={draft.id} className="card stack">
                    <div className="row" style={{ justifyContent: "space-between" }}>
                      <div>
                        <p className="section-title">
                          V{draft.version} · {draft.title}
                        </p>
                        <p className="muted">创建于 {formatDateTime(draft.createdAt)}</p>
                      </div>
                      <div className="row">
                        {plan.selectedDraftId === draft.id ? <span className="pill success">当前正式稿</span> : null}
                        <span className="pill">{formatEnumLabel(draft.reviewStatus)}</span>
                      </div>
                    </div>

                    <div className="grid two">
                      <div className="card">
                        <p className="section-title">基础检查</p>
                        <p>字数：{report.characterCount}</p>
                        <p>段落数：{report.paragraphCount}</p>
                        <p>禁用词命中：{report.forbiddenWordHits.join("、") || "无"}</p>
                        <p>重复段落：{report.duplicateParagraphs.length > 0 ? report.duplicateParagraphs.join(" / ") : "无"}</p>
                        <p>角色漂移提示：{report.missingPrimaryCharacters.join("、") || "无明显风险"}</p>
                        <p className="muted">{report.suggestions.join(" ") || "当前未触发额外提醒。"}</p>
                      </div>
                      <div className="card">
                        <p className="section-title">元信息</p>
                        <p>{metadata?.blurb ?? "还没有生成章节简介。"}</p>
                        <p className="muted">
                          标签：{Array.isArray(metadata?.tags) && metadata.tags.length > 0 ? metadata.tags.join(" / ") : "未生成"}
                        </p>
                        {draft.reviewerNote ? <p className="muted">审稿备注：{draft.reviewerNote}</p> : null}
                      </div>
                    </div>

                    <div className="row">
                      {plan.selectedDraftId !== draft.id ? (
                        <form action={`/api/projects/${id}/drafts/select`} method="post">
                          <input type="hidden" name="chapterPlanId" value={plan.id} />
                          <input type="hidden" name="draftId" value={draft.id} />
                          <button className="button" type="submit">设为正式稿</button>
                        </form>
                      ) : null}
                      <form action={`/api/projects/${id}/drafts/review`} method="post">
                        <input type="hidden" name="draftId" value={draft.id} />
                        <input type="hidden" name="reviewStatus" value="APPROVED" />
                        <button className="button secondary" type="submit">标记通过</button>
                      </form>
                      <form action={`/api/projects/${id}/drafts/review`} method="post">
                        <input type="hidden" name="draftId" value={draft.id} />
                        <input type="hidden" name="reviewStatus" value="REJECTED" />
                        <button className="button danger" type="submit">标记退回</button>
                      </form>
                      <form action={`/api/projects/${id}/drafts/metadata`} method="post">
                        <input type="hidden" name="chapterPlanId" value={plan.id} />
                        <input type="hidden" name="draftId" value={draft.id} />
                        <button className="button ghost" type="submit">刷新元信息</button>
                      </form>
                    </div>

                    <div className="card">
                      <div className="prose">{draft.body}</div>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        ))
      )}
    </div>
  );
}
