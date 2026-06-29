import { GenerationJobStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatEnumLabel } from "@/lib/utils";
import { listRecentJobs } from "@/modules/generation/job-service";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProjectOverviewPage({ params }: PageProps) {
  const { id } = await params;
  const [project, jobs] = await Promise.all([
    prisma.novelProject.findUniqueOrThrow({
      where: { id },
      include: {
        chosenTopicCandidate: true,
        chapterPlans: {
          orderBy: { chapterNumber: "asc" },
        },
        chapterDrafts: true,
        publishRecords: true,
      },
    }),
    listRecentJobs(id),
  ]);

  return (
    <div className="grid two">
      <section className="card stack">
        <p className="section-title">项目摘要</p>
        <p><strong>一句话卖点：</strong>{project.logline ?? "还没有生成项目摘要"}</p>
        <p className="prose">{project.summary ?? "你可以先补充设定，再点击“生成项目摘要”让 AI 提炼整书主线。"}</p>
        <div className="row">
          <form action={`/api/projects/${id}/summary`} method="post">
            <button className="button" type="submit">生成项目摘要</button>
          </form>
        </div>
      </section>

      <section className="card stack">
        <p className="section-title">推进状态</p>
        <p><strong>当前阶段：</strong>{project.currentStage ?? "待开始"}</p>
        <p><strong>目标字数：</strong>{project.targetWords.toLocaleString()} 字</p>
        <p><strong>章纲数量：</strong>{project.chapterPlans.length}</p>
        <p><strong>草稿版本：</strong>{project.chapterDrafts.length}</p>
        <p><strong>发布记录：</strong>{project.publishRecords.length}</p>
        <p><strong>最后更新：</strong>{formatDateTime(project.updatedAt)}</p>
      </section>

      <section className="card stack">
        <p className="section-title">已采纳候选</p>
        {project.chosenTopicCandidate ? (
          <>
            <p><strong>标题方向：</strong>{project.chosenTopicCandidate.title}</p>
            <p><strong>卖点：</strong>{project.chosenTopicCandidate.hook}</p>
            <p><strong>主角：</strong>{project.chosenTopicCandidate.protagonist}</p>
            <p><strong>冲突：</strong>{project.chosenTopicCandidate.conflict}</p>
            {project.chosenTopicCandidate.riskNote ? <p><strong>风险：</strong>{project.chosenTopicCandidate.riskNote}</p> : null}
          </>
        ) : (
          <p className="muted">这个项目不是从选题池采纳而来，或者还没有绑定候选选题。</p>
        )}
      </section>

      <section className="card stack">
        <p className="section-title">最近任务</p>
        {jobs.length === 0 ? (
          <p className="muted">还没有生成任务。</p>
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
  );
}
