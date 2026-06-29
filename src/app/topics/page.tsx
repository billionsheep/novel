import { GenerationJobStatus } from "@prisma/client";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { formatDateTime, formatEnumLabel } from "@/lib/utils";
import { listRecentJobs } from "@/modules/generation/job-service";
import { getModelSettings } from "@/modules/settings/service";

export const dynamic = "force-dynamic";

export default async function TopicsPage() {
  const [modelSettings, candidates, jobs] = await Promise.all([
    getModelSettings(),
    prisma.topicCandidate.findMany({
      orderBy: [{ createdAt: "desc" }],
      take: 18,
      include: {
        project: true,
      },
    }),
    listRecentJobs(),
  ]);

  const groups = new Map<string, typeof candidates>();
  for (const candidate of candidates) {
    const current = groups.get(candidate.batchKey) ?? [];
    current.push(candidate);
    groups.set(candidate.batchKey, current);
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">Topic Intake</p>
          <h1 className="page-title">选题池</h1>
          <p className="muted">
            先输入一个题材方向，让 AI 产出 5-10 个候选。你负责拍板，系统负责把候选接进项目工作流。
          </p>
        </div>
        <div className={`pill ${modelSettings.isReady ? "success" : "warning"}`}>
          {modelSettings.isMockMode
            ? "当前模型：本地 Mock"
            : modelSettings.hasApiKey
              ? `当前模型：${modelSettings.model}`
              : "请先配置模型"}
        </div>
      </div>

      <section className="card">
        <p className="section-title">生成候选选题</p>
        <form action="/api/topics/generate" method="post" className="form-grid">
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="seedText">选题种子</label>
            <textarea
              id="seedText"
              name="seedText"
              defaultValue="现代都市逆袭，主角拿到一种能看穿谎言的能力，前三章要有明显爆点。"
            />
          </div>
          <div className="field">
            <label htmlFor="batchSize">候选数量</label>
            <input id="batchSize" name="batchSize" type="number" min="3" max="10" defaultValue="5" />
          </div>
          <div className="row" style={{ gridColumn: "1 / -1" }}>
            <button className="button" type="submit">加入生成队列</button>
            <Link className="button secondary" href="/settings/model">前往配置模型</Link>
          </div>
        </form>
        <div className="row" style={{ marginTop: "1rem", justifyContent: "space-between" }}>
          <p className="muted">如果你想先看全链路页面，可以直接创建一个内置演示项目。</p>
          <form action="/api/demo/project" method="post">
            <button className="button secondary" type="submit">创建演示项目</button>
          </form>
        </div>
      </section>

      <div className="grid two">
        <section className="card stack">
          <p className="section-title">最近候选批次</p>
          {groups.size === 0 ? (
            <p className="muted">还没有候选选题，先跑一批看看。</p>
          ) : (
            [...groups.entries()].map(([batchKey, batch]) => (
              <div key={batchKey} className="card">
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <div>
                    <p className="section-title">{batch[0]?.seedText}</p>
                    <p className="muted mono">{batchKey}</p>
                  </div>
                  <span className="pill">{batch.length} 个候选</span>
                </div>
                <div className="stack" style={{ marginTop: "0.8rem" }}>
                  {batch.map((candidate) => (
                    <div key={candidate.id} className="card">
                      <div className="row" style={{ justifyContent: "space-between" }}>
                        <div>
                          <p className="section-title">{candidate.title}</p>
                          <p className="muted">{candidate.genre ?? "待补充题材"}</p>
                        </div>
                        <span className="pill success">推荐度 {candidate.score ?? 80}</span>
                      </div>
                      <p><strong>卖点：</strong>{candidate.hook}</p>
                      <p><strong>主角：</strong>{candidate.protagonist}</p>
                      <p><strong>冲突：</strong>{candidate.conflict}</p>
                      {candidate.riskNote ? <p><strong>风险：</strong>{candidate.riskNote}</p> : null}
                      <div className="row">
                        {candidate.projectId ? (
                          <Link className="button secondary" href={`/projects/${candidate.projectId}`}>已采纳，进入项目</Link>
                        ) : (
                          <form action="/api/topics/adopt" method="post">
                            <input type="hidden" name="candidateId" value={candidate.id} />
                            <button className="button" type="submit">采纳为项目</button>
                          </form>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>

        <section className="card stack">
          <p className="section-title">最近任务</p>
          {jobs.length === 0 ? (
            <p className="muted">当前没有生成任务。</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>类型</th>
                  <th>状态</th>
                  <th>时间</th>
                  <th>错误</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>{formatEnumLabel(job.type)}</td>
                    <td>{formatEnumLabel(job.status)}</td>
                    <td>{formatDateTime(job.createdAt)}</td>
                    <td className="muted">{job.lastError ?? "-"}</td>
                    <td>
                      {job.status === GenerationJobStatus.FAILED || job.status === GenerationJobStatus.CANCELLED ? (
                        <form action={`/api/jobs/${job.id}/retry`} method="post">
                          <button className="button ghost" type="submit">重试任务</button>
                        </form>
                      ) : (
                        <span className="muted">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}
