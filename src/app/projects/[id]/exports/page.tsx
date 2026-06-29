import { PublishRecordStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatEnumLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ExportsPage({ params }: PageProps) {
  const { id } = await params;
  const project = await prisma.novelProject.findUniqueOrThrow({
    where: { id },
    include: {
      chapterPlans: {
        orderBy: { chapterNumber: "asc" },
        include: {
          selectedDraft: true,
          exportArtifacts: {
            orderBy: { createdAt: "desc" },
          },
          publishRecords: {
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  return (
    <div className="stack">
      {project.chapterPlans.map((plan) => {
        const latestArtifact = plan.exportArtifacts[0];
        return (
          <section key={plan.id} className="card stack">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>
                <p className="section-title">第 {plan.chapterNumber} 章 · {plan.title}</p>
                <p className="muted">
                  正式稿：{plan.selectedDraft ? `V${plan.selectedDraft.version} · ${plan.selectedDraft.title}` : "尚未选择"}
                </p>
              </div>
              <span className="pill">{formatEnumLabel(plan.status)}</span>
            </div>

            <div className="row">
              <form action={`/api/projects/${id}/exports/generate`} method="post">
                <input type="hidden" name="chapterPlanId" value={plan.id} />
                <button className="button" type="submit" disabled={!plan.selectedDraft}>
                  导出 txt / md
                </button>
              </form>
            </div>

            <div className="grid two">
              <div className="card stack">
                <p className="section-title">导出历史</p>
                {plan.exportArtifacts.length === 0 ? (
                  <p className="muted">还没有导出记录。</p>
                ) : (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Profile</th>
                        <th>文件名</th>
                        <th>路径</th>
                        <th>时间</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plan.exportArtifacts.map((artifact) => (
                        <tr key={artifact.id}>
                          <td>{formatEnumLabel(artifact.profile)}</td>
                          <td>{artifact.fileName}</td>
                          <td className="mono">{artifact.filePath}</td>
                          <td>{formatDateTime(artifact.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="card stack">
                <p className="section-title">发布记录</p>
                <form action={`/api/projects/${id}/publish`} method="post" className="form-grid single">
                  <input type="hidden" name="chapterPlanId" value={plan.id} />
                  {latestArtifact ? <input type="hidden" name="exportArtifactId" value={latestArtifact.id} /> : null}
                  <div className="field">
                    <label htmlFor={`platform-${plan.id}`}>平台</label>
                    <input id={`platform-${plan.id}`} name="platform" defaultValue="番茄" />
                  </div>
                  <div className="field">
                    <label htmlFor={`status-${plan.id}`}>状态</label>
                    <select id={`status-${plan.id}`} name="status" defaultValue={PublishRecordStatus.PUBLISHED}>
                      {Object.values(PublishRecordStatus).map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor={`resultUrl-${plan.id}`}>结果链接</label>
                    <input id={`resultUrl-${plan.id}`} name="resultUrl" placeholder="可选，贴后台链接或记录页链接" />
                  </div>
                  <div className="field">
                    <label htmlFor={`publishedAt-${plan.id}`}>发布时间</label>
                    <input id={`publishedAt-${plan.id}`} name="publishedAt" type="datetime-local" />
                  </div>
                  <div className="field">
                    <label htmlFor={`note-${plan.id}`}>备注</label>
                    <textarea id={`note-${plan.id}`} name="note" placeholder="例如：已手工发布到番茄后台，等待审核" />
                  </div>
                  <div className="row">
                    <button className="button secondary" type="submit">记录发布状态</button>
                  </div>
                </form>

                {plan.publishRecords.length === 0 ? (
                  <p className="muted">还没有发布记录。</p>
                ) : (
                  plan.publishRecords.map((record) => (
                    <div key={record.id} className="card">
                      <div className="row" style={{ justifyContent: "space-between" }}>
                        <p className="section-title">{record.platform}</p>
                        <span className="pill">{formatEnumLabel(record.status)}</span>
                      </div>
                      <p className="muted">记录时间：{formatDateTime(record.createdAt)}</p>
                      {record.publishedAt ? <p>发布时间：{formatDateTime(record.publishedAt)}</p> : null}
                      {record.resultUrl ? <p className="mono">{record.resultUrl}</p> : null}
                      {record.note ? <p className="prose">{record.note}</p> : null}
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
