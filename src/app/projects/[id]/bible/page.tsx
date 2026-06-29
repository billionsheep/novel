import { StoryBibleKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function StoryBiblePage({ params }: PageProps) {
  const { id } = await params;
  const project = await prisma.novelProject.findUniqueOrThrow({
    where: { id },
    include: {
      storyBibleItems: {
        orderBy: [{ kind: "asc" }, { orderIndex: "asc" }, { createdAt: "asc" }],
      },
      characterCards: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return (
    <div className="grid two">
      <section className="card stack">
        <p className="section-title">新增设定条目</p>
        <form action={`/api/projects/${id}/bible`} method="post" className="form-grid">
          <input type="hidden" name="mode" value="item" />
          <div className="field">
            <label htmlFor="kind">条目类型</label>
            <select id="kind" name="kind" defaultValue={StoryBibleKind.WORLD}>
              {Object.values(StoryBibleKind).map((kind) => (
                <option key={kind} value={kind}>{kind}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="title">条目标题</label>
            <input id="title" name="title" placeholder="例如：能力限制" />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="content">条目内容</label>
            <textarea id="content" name="content" placeholder="写清楚背景、规则、禁区或术语说明" />
          </div>
          <div className="row" style={{ gridColumn: "1 / -1" }}>
            <button className="button" type="submit">保存设定条目</button>
          </div>
        </form>
      </section>

      <section className="card stack">
        <p className="section-title">新增角色卡</p>
        <form action={`/api/projects/${id}/bible`} method="post" className="form-grid">
          <input type="hidden" name="mode" value="character" />
          <div className="field">
            <label htmlFor="name">角色名</label>
            <input id="name" name="name" placeholder="例如：顾川" />
          </div>
          <div className="field">
            <label htmlFor="role">角色定位</label>
            <input id="role" name="role" placeholder="主角 / 对手 / 搭档" />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="profile">人物设定</label>
            <textarea id="profile" name="profile" placeholder="人物背景、能力、性格和出场气质" />
          </div>
          <div className="field">
            <label htmlFor="goal">人物目标</label>
            <input id="goal" name="goal" placeholder="这个阶段想要什么" />
          </div>
          <div className="field">
            <label htmlFor="conflict">人物冲突</label>
            <input id="conflict" name="conflict" placeholder="他/她最大的矛盾是什么" />
          </div>
          <div className="field" style={{ gridColumn: "1 / -1" }}>
            <label htmlFor="notes">补充备注</label>
            <textarea id="notes" name="notes" placeholder="口头禅、关系线、出场要求等" />
          </div>
          <div className="row" style={{ gridColumn: "1 / -1" }}>
            <button className="button" type="submit">保存角色卡</button>
          </div>
        </form>
      </section>

      <section className="card stack">
        <p className="section-title">现有设定</p>
        {project.storyBibleItems.length === 0 ? (
          <p className="muted">还没有设定条目。</p>
        ) : (
          project.storyBibleItems.map((item) => (
            <div key={item.id} className="card">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <p className="section-title">{item.title}</p>
                <span className="pill">{item.kind}</span>
              </div>
              <p className="prose">{item.content}</p>
            </div>
          ))
        )}
      </section>

      <section className="card stack">
        <p className="section-title">角色卡</p>
        {project.characterCards.length === 0 ? (
          <p className="muted">还没有角色卡。</p>
        ) : (
          project.characterCards.map((character) => (
            <div key={character.id} className="card">
              <p className="section-title">{character.name}</p>
              <p><strong>定位：</strong>{character.role}</p>
              <p className="prose">{character.profile}</p>
              {character.goal ? <p><strong>目标：</strong>{character.goal}</p> : null}
              {character.conflict ? <p><strong>冲突：</strong>{character.conflict}</p> : null}
              {character.notes ? <p className="muted">备注：{character.notes}</p> : null}
            </div>
          ))
        )}
      </section>
    </div>
  );
}
