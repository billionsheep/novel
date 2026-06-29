import Link from "next/link";

import { ProjectStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatEnumLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{
    status?: string;
  }>;
};

const filters: Array<{ label: string; value?: ProjectStatus }> = [
  { label: "全部项目" },
  { label: "进行中", value: ProjectStatus.ACTIVE },
  { label: "已发布", value: ProjectStatus.PUBLISHED },
  { label: "暂停", value: ProjectStatus.PAUSED },
];

export default async function ProjectsPage({ searchParams }: PageProps) {
  const { status } = await searchParams;
  const currentStatus = status && status in ProjectStatus ? (status as ProjectStatus) : undefined;

  const projects = await prisma.novelProject.findMany({
    where: currentStatus
      ? {
          status: currentStatus,
        }
      : undefined,
    orderBy: [{ updatedAt: "desc" }],
    include: {
      chapterPlans: true,
      publishRecords: true,
    },
  });

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">Projects</p>
          <h1 className="page-title">项目库</h1>
          <p className="muted">这里管理你已经决定要写的小说项目。可以从选题池采纳，也可以直接手工建项目。</p>
        </div>
      </div>

      <section className="card">
        <div className="row">
          {filters.map((filter) => (
            <Link
              key={filter.label}
              href={filter.value ? `/projects?status=${filter.value}` : "/projects"}
              className={`button ${filter.value === currentStatus || (!filter.value && !currentStatus) ? "" : "secondary"}`}
            >
              {filter.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <p className="section-title">快速演示</p>
            <p className="muted">不配置模型也可以先创建一个完整样例，直接体验设定、草稿、导出和发布记录页面。</p>
          </div>
          <form action="/api/demo/project" method="post">
            <button className="button secondary" type="submit">创建演示项目</button>
          </form>
        </div>
      </section>

      <div className="grid two">
        <section className="card stack">
          <p className="section-title">手工新建项目</p>
          <form action="/api/projects/create" method="post" className="form-grid">
            <div className="field">
              <label htmlFor="title">项目标题</label>
              <input id="title" name="title" placeholder="例如：谎言识别者" />
            </div>
            <div className="field">
              <label htmlFor="genre">题材</label>
              <input id="genre" name="genre" placeholder="都市 / 轻悬疑 / 脑洞" />
            </div>
            <div className="field">
              <label htmlFor="audience">读者定位</label>
              <input id="audience" name="audience" placeholder="番茄大众向 / 男频快节奏" />
            </div>
            <div className="field">
              <label htmlFor="targetPlatform">目标平台</label>
              <input id="targetPlatform" name="targetPlatform" defaultValue="番茄" />
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="styleNotes">风格要求</label>
              <textarea id="styleNotes" name="styleNotes" placeholder="例如：快节奏、口语化、前三章强爆点" />
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="forbiddenRules">禁区规则</label>
              <textarea id="forbiddenRules" name="forbiddenRules" placeholder="例如：不要后宫、不要修仙、不要穿越解释流" />
            </div>
            <div className="field">
              <label htmlFor="targetWords">目标字数</label>
              <input id="targetWords" name="targetWords" type="number" defaultValue="500000" />
            </div>
            <div className="row" style={{ gridColumn: "1 / -1" }}>
              <button className="button" type="submit">创建项目</button>
            </div>
          </form>
        </section>

        <section className="card stack">
          <p className="section-title">项目列表</p>
          {projects.length === 0 ? (
            <p className="muted">当前筛选条件下还没有项目。</p>
          ) : (
            projects.map((project) => (
              <div key={project.id} className="card">
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <div>
                    <p className="section-title">{project.title}</p>
                    <p className="muted">{project.genre} · {project.targetPlatform}</p>
                  </div>
                  <span className="pill">{formatEnumLabel(project.status)}</span>
                </div>
                <p><strong>当前阶段：</strong>{project.currentStage ?? "待推进"}</p>
                <p><strong>章纲数量：</strong>{project.chapterPlans.length}</p>
                <p><strong>发布时间记录：</strong>{project.publishRecords.length}</p>
                <p className="muted">最后更新：{formatDateTime(project.updatedAt)}</p>
                <div className="row">
                  <Link className="button" href={`/projects/${project.id}`}>进入项目</Link>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
