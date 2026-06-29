import Link from "next/link";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PlanningPage({ params }: PageProps) {
  const { id } = await params;
  const project = await prisma.novelProject.findUniqueOrThrow({
    where: { id },
    include: {
      chapterPlans: {
        orderBy: { chapterNumber: "asc" },
      },
    },
  });

  const nextChapterNumber = (project.chapterPlans.at(-1)?.chapterNumber ?? 0) + 1;

  return (
    <div className="stack">
      <section className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <p className="section-title">AI 生成章纲</p>
            <p className="muted">默认从下一章开始生成 3 章，不会删除已有记录；若目标章节已有草稿，worker 会跳过覆盖。</p>
          </div>
        </div>
        <form action={`/api/projects/${id}/planning/generate`} method="post" className="form-grid" style={{ marginTop: "1rem" }}>
          <div className="field">
            <label htmlFor="startChapter">起始章节</label>
            <input id="startChapter" name="startChapter" type="number" min="1" defaultValue={nextChapterNumber} />
          </div>
          <div className="field">
            <label htmlFor="count">生成数量</label>
            <input id="count" name="count" type="number" min="1" max="10" defaultValue="3" />
          </div>
          <div className="row" style={{ gridColumn: "1 / -1" }}>
            <button className="button" type="submit">加入章纲生成队列</button>
          </div>
        </form>
      </section>

      <section className="card">
        <p className="section-title">手工新增章节卡</p>
        <form action={`/api/projects/${id}/planning/save`} method="post" className="form-grid">
          <div className="field">
            <label htmlFor="chapterNumber">章节编号</label>
            <input id="chapterNumber" name="chapterNumber" type="number" min="1" defaultValue={nextChapterNumber} />
          </div>
          <div className="field">
            <label htmlFor="title">章节标题</label>
            <input id="title" name="title" placeholder="例如：他第一次看见谎言发光" />
          </div>
          <div className="field">
            <label htmlFor="arcTitle">卷标题</label>
            <input id="arcTitle" name="arcTitle" placeholder="第一卷：谎言开始发光" />
          </div>
          <div className="field">
            <label htmlFor="targetWords">目标字数</label>
            <input id="targetWords" name="targetWords" type="number" defaultValue="2500" />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="goal">章节目标</label>
            <textarea id="goal" name="goal" />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="conflict">核心冲突</label>
            <textarea id="conflict" name="conflict" />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="requiredBeats">必须出现的信息</label>
            <textarea id="requiredBeats" name="requiredBeats" />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="hook">章末钩子</label>
            <textarea id="hook" name="hook" />
          </div>
          <div className="row" style={{ gridColumn: "1 / -1" }}>
            <button className="button" type="submit">保存章节卡</button>
          </div>
        </form>
      </section>

      <section className="card stack">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <p className="section-title">现有章纲</p>
          <Link className="button secondary" href={`/projects/${id}/drafts`}>前往草稿区</Link>
        </div>
        {project.chapterPlans.length === 0 ? (
          <p className="muted">还没有章纲，先生成一批或手工补一章。</p>
        ) : (
          project.chapterPlans.map((plan) => (
            <form key={plan.id} action={`/api/projects/${id}/planning/save`} method="post" className="card form-grid">
              <input type="hidden" name="planId" value={plan.id} />
              <div className="field">
                <label>章节编号</label>
                <input name="chapterNumber" type="number" min="1" defaultValue={plan.chapterNumber} />
              </div>
              <div className="field">
                <label>章节标题</label>
                <input name="title" defaultValue={plan.title} />
              </div>
              <div className="field">
                <label>卷标题</label>
                <input name="arcTitle" defaultValue={plan.arcTitle ?? ""} />
              </div>
              <div className="field">
                <label>目标字数</label>
                <input name="targetWords" type="number" defaultValue={plan.targetWords} />
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>章节目标</label>
                <textarea name="goal" defaultValue={plan.goal} />
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>核心冲突</label>
                <textarea name="conflict" defaultValue={plan.conflict} />
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>必须出现的信息</label>
                <textarea name="requiredBeats" defaultValue={plan.requiredBeats} />
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>章末钩子</label>
                <textarea name="hook" defaultValue={plan.hook} />
              </div>
              <div className="row" style={{ gridColumn: "1 / -1" }}>
                <button className="button" type="submit">保存修改</button>
                <input type="hidden" name="chapterPlanId" value={plan.id} />
                <button
                  className="button secondary"
                  type="submit"
                  formAction={`/api/projects/${id}/drafts/generate`}
                  formMethod="post"
                >
                  生成这一章草稿
                </button>
              </div>
            </form>
          ))
        )}
      </section>
    </div>
  );
}
