# Novel Topic Factory Bootstrap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为 `novel` 补齐题材工厂一期的项目管理层、`workspace-pm` 接手入口和 Git 基线，让项目可以被稳定接手、验证和按“大更新”节奏推送。

**Architecture:** 保留现有 `novel` 的小说生产台架构，只新增一层“题材工厂管理骨架”。管理层分成仓库内 `pm/` 文件、已有 `.ai/` 文档更新、`workspace-pm` 模式切换与仓库 Git 绑定四部分，全部走最小必要修改。

**Tech Stack:** Markdown, `workspace-pm` CLI, Git, `npm`, Next.js 16, React 19, TypeScript, Prisma, SQLite

## Global Constraints

- 不改现有业务源码，不重构数据模型，不把系统改成短剧专用架构。
- 不新增第三方依赖。
- `novel` 一期目标固定为：批量测试 `10-20` 个方向，以 `爆点强度` 为核心指标，每个方向推进到“前三章章纲”后首轮判断。
- `workspace-pm` 模式目标值固定为 `safe_auto_run`。
- 允许的自动动作只包括：更新 `pm/`、更新文档、跑 `npm run smoke:mock`、跑 `npm run lint`、生成 handoff。
- 禁止部署、推送 Git、改写 Git 历史、自动修改业务源码、读取无关密钥。
- 远端仓库固定为 `git@github.com:billionsheep/novel.git`。
- 每次“大更新”前必须确保 `smoke:mock` 与 `lint` 可通过，且 `pm/`、`.ai/`、代码状态一致。

---

### Task 1: 建立 `pm/` 题材工厂管理骨架

**Files:**
- Create: `pm/status.md`
- Create: `pm/task_inbox.md`
- Create: `pm/last_handoff.md`
- Create: `pm/topic_factory.md`

**Interfaces:**
- Consumes: `README.md`, `docs/产品总览.md`, `docs/superpowers/specs/2026-06-29-novel-topic-factory-design.md`
- Produces: `pm/` 目录四个稳定入口文件，供 `workspace-pm handoff novel`、人工接手和后续 `safe_auto_run` 刷新使用

- [ ] **Step 1: 创建 `pm/` 目录和四个文件的初稿**

```bash
mkdir -p /Users/moon/Workspace/projects/novel/pm
```

```markdown
# novel status

- updated_at: `2026-06-29T00:00:00+08:00`
- mode: `safe_auto_run`
- stage: `topic_factory_bootstrap`
- summary: 已确认一期目标为题材工厂，按爆点强度批量测试 10-20 个方向，每个方向推进到前三章章纲后首轮判断。
- validation:
  - `npm run smoke:mock`
  - `npm run lint`
- preferred_focus: `爆点强度`
```

```markdown
# novel task inbox

- updated_at: `2026-06-29T00:00:00+08:00`
- 当前最小下一步: 补齐题材工厂批次规则、同步 `.ai/`、切换 `workspace-pm` 模式并建立 Git 基线。
- 交付口径:
  - 单个方向只推进到前三章章纲
  - 首轮只按爆点强度做 `继续 / 观察 / 淘汰`
- 风险:
  - 不要把范围扩成短剧专用系统
  - 不要在无基线时直接推送远端
- 验证命令:
  - `npm run smoke:mock`
  - `npm run lint`
  - `/Users/moon/Workspace/tools/workspace-pm/.venv/bin/workspace-pm status --home /Users/moon/Workspace/tools/workspace-pm | rg '^novel'`
```

```markdown
# novel handoff

- updated_at: `2026-06-29T00:00:00+08:00`
- current_state: `topic_factory_bootstrap`
- summary: 项目已有可运行 MVP，本轮接手目标不是改产品架构，而是把它收口成可批量测题材的题材工厂。
- next_step: 先完成 `pm/`、`.ai/`、`workspace-pm`、Git 四层基线，再开始批次化推进题材。
- preferred_session: `codex resume 019ed41d-6ca1-7081-93df-afcbf152bdc5`
```

```markdown
# novel topic factory

## 一期目标

- 目标：批量测试 `10-20` 个题材方向
- 主指标：`爆点强度`
- 单题材测试深度：推进到 `前三章章纲`
- 首轮结论：`继续 / 观察 / 淘汰`

## 爆点强度判断口径

- 标题和卖点是否第一眼抓人
- 主角设定是否有记忆点
- 冲突是否在前三章迅速建立
- 是否持续提供反转、悬念和追读钩子
- 爽点密度是否高于解释密度

## 当前批次模板

| 方向 | 当前阶段 | 爆点判断 | 结论 | 备注 |
| --- | --- | --- | --- | --- |
| 批次-001-方向-A | 候选中 | 未评估 | 未判定 | 首轮执行时替换为真实方向名 |

## 工作边界

- 不直接扩成短剧专用系统
- 不直接写完整部长篇
- 不以自动发布为目标
```

- [ ] **Step 2: 用 `apply_patch` 写入这四个文件**

```diff
*** Begin Patch
*** Add File: /Users/moon/Workspace/projects/novel/pm/status.md
+# novel status
+
+- updated_at: `2026-06-29T00:00:00+08:00`
+- mode: `safe_auto_run`
+- stage: `topic_factory_bootstrap`
+- summary: 已确认一期目标为题材工厂，按爆点强度批量测试 10-20 个方向，每个方向推进到前三章章纲后首轮判断。
+- validation:
+  - `npm run smoke:mock`
+  - `npm run lint`
+- preferred_focus: `爆点强度`
*** Add File: /Users/moon/Workspace/projects/novel/pm/task_inbox.md
+# novel task inbox
+
+- updated_at: `2026-06-29T00:00:00+08:00`
+- 当前最小下一步: 补齐题材工厂批次规则、同步 `.ai/`、切换 `workspace-pm` 模式并建立 Git 基线。
+- 交付口径:
+  - 单个方向只推进到前三章章纲
+  - 首轮只按爆点强度做 `继续 / 观察 / 淘汰`
+- 风险:
+  - 不要把范围扩成短剧专用系统
+  - 不要在无基线时直接推送远端
+- 验证命令:
+  - `npm run smoke:mock`
+  - `npm run lint`
+  - `/Users/moon/Workspace/tools/workspace-pm/.venv/bin/workspace-pm status --home /Users/moon/Workspace/tools/workspace-pm | rg '^novel'`
*** Add File: /Users/moon/Workspace/projects/novel/pm/last_handoff.md
+# novel handoff
+
+- updated_at: `2026-06-29T00:00:00+08:00`
+- current_state: `topic_factory_bootstrap`
+- summary: 项目已有可运行 MVP，本轮接手目标不是改产品架构，而是把它收口成可批量测题材的题材工厂。
+- next_step: 先完成 `pm/`、`.ai/`、`workspace-pm`、Git 四层基线，再开始批次化推进题材。
+- preferred_session: `codex resume 019ed41d-6ca1-7081-93df-afcbf152bdc5`
*** Add File: /Users/moon/Workspace/projects/novel/pm/topic_factory.md
+# novel topic factory
+
+## 一期目标
+
+- 目标：批量测试 `10-20` 个题材方向
+- 主指标：`爆点强度`
+- 单题材测试深度：推进到 `前三章章纲`
+- 首轮结论：`继续 / 观察 / 淘汰`
+
+## 爆点强度判断口径
+
+- 标题和卖点是否第一眼抓人
+- 主角设定是否有记忆点
+- 冲突是否在前三章迅速建立
+- 是否持续提供反转、悬念和追读钩子
+- 爽点密度是否高于解释密度
+
+## 当前批次模板
+
+| 方向 | 当前阶段 | 爆点判断 | 结论 | 备注 |
+| --- | --- | --- | --- | --- |
+| 批次-001-方向-A | 候选中 | 未评估 | 未判定 | 首轮执行时替换为真实方向名 |
+
+## 工作边界
+
+- 不直接扩成短剧专用系统
+- 不直接写完整部长篇
+- 不以自动发布为目标
*** End Patch
```

- [ ] **Step 3: 检查 `pm/` 文件内容是否落盘**

Run: `find /Users/moon/Workspace/projects/novel/pm -maxdepth 1 -type f | sort && sed -n '1,120p' /Users/moon/Workspace/projects/novel/pm/status.md`

Expected: 输出 `status.md`、`task_inbox.md`、`last_handoff.md`、`topic_factory.md`，且 `status.md` 含 `mode: safe_auto_run` 与 `stage: topic_factory_bootstrap`

- [ ] **Step 4: 本任务本地提交**

```bash
git add /Users/moon/Workspace/projects/novel/pm
git commit -m "docs: add topic factory pm baseline"
```

Expected: 成功生成本地提交；如果当前还没初始化 Git，则在 Task 4 统一提交，本步跳过

### Task 2: 同步 `.ai/` 到题材工厂阶段

**Files:**
- Modify: `.ai/project-context.md`
- Modify: `.ai/tracker.md`
- Modify: `.ai/decisions.md`
- Modify: `.ai/workflow.md`

**Interfaces:**
- Consumes: `docs/superpowers/specs/2026-06-29-novel-topic-factory-design.md`, `pm/topic_factory.md`
- Produces: `.ai/` 中一致的阶段定位、决策和工作流，供后续 agent 与 handoff 读取

- [ ] **Step 1: 为四份 `.ai/` 文件准备最小修改文本**

```markdown
## 一期阶段补充

- 当前阶段从“本地可用 MVP”切换到“题材工厂一期”
- 目标：批量测试 `10-20` 个方向
- 主指标：`爆点强度`
- 单个方向只推进到 `前三章章纲`
- 首轮结论只分为：`继续 / 观察 / 淘汰`
```

```markdown
## 2026-06-29

### 决策 10

- 决定：`novel` 一期按题材工厂推进，而不是直接深写单本小说或重构成短剧专用系统。
- 原因：现有骨架已经能跑通，先用最小成本批量测试题材，更适合当前阶段。
- 影响：管理、验证和 handoff 都围绕 `爆点强度 + 前三章章纲` 展开。
```

```markdown
## 题材工厂一期工作流

1. 生成候选题材
2. 采纳方向并建项目
3. 补最小必要设定
4. 生成前三章章纲
5. 按爆点强度做 `继续 / 观察 / 淘汰`
6. 只有进入 `继续` 的方向才进入更深写作
```

- [ ] **Step 2: 用 `apply_patch` 修改 `.ai/` 文件**

```diff
*** Begin Patch
*** Update File: /Users/moon/Workspace/projects/novel/.ai/project-context.md
@@
+## 一期阶段补充
+
+- 当前阶段从“本地可用 MVP”切换到“题材工厂一期”
+- 目标：批量测试 `10-20` 个方向
+- 主指标：`爆点强度`
+- 单个方向只推进到 `前三章章纲`
+- 首轮结论只分为：`继续 / 观察 / 淘汰`
*** Update File: /Users/moon/Workspace/projects/novel/.ai/tracker.md
@@
+## 题材工厂一期
+
+- 当前主目标：把项目收口成题材工厂，而不是继续扩张为更大的写作系统
+- 当前验收口径：围绕 `爆点强度` 批量测试 `10-20` 个方向
+- 当前单方向深度：推进到 `前三章章纲`
+- 当前输出结论：`继续 / 观察 / 淘汰`
*** Update File: /Users/moon/Workspace/projects/novel/.ai/decisions.md
@@
+## 2026-06-29
+
+### 决策 10
+
+- 决定：`novel` 一期按题材工厂推进，而不是直接深写单本小说或重构成短剧专用系统。
+- 原因：现有骨架已经能跑通，先用最小成本批量测试题材，更适合当前阶段。
+- 影响：管理、验证和 handoff 都围绕 `爆点强度 + 前三章章纲` 展开。
*** Update File: /Users/moon/Workspace/projects/novel/.ai/workflow.md
@@
+## 题材工厂一期工作流
+
+1. 生成候选题材
+2. 采纳方向并建项目
+3. 补最小必要设定
+4. 生成前三章章纲
+5. 按爆点强度做 `继续 / 观察 / 淘汰`
+6. 只有进入 `继续` 的方向才进入更深写作
*** End Patch
```

- [ ] **Step 3: 检查 `.ai/` 是否与 spec 一致**

Run: `rg -n "题材工厂一期|爆点强度|前三章章纲|继续 / 观察 / 淘汰" /Users/moon/Workspace/projects/novel/.ai`

Expected: 四份 `.ai/` 文件都能搜到一致的阶段口径

- [ ] **Step 4: 本任务本地提交**

```bash
git add /Users/moon/Workspace/projects/novel/.ai
git commit -m "docs: align ai context with topic factory stage"
```

Expected: 成功生成本地提交；如果当前还没初始化 Git，则在 Task 4 统一提交，本步跳过

### Task 3: 把 `novel` 切到 `workspace-pm` 的 `safe_auto_run`

**Files:**
- Modify: `/Users/moon/Workspace/tools/workspace-pm/registry/portfolio.yaml`
- Read: `/Users/moon/Workspace/tools/workspace-pm/registry/thread_catalog.yaml`
- Read: `/Users/moon/Workspace/projects/novel/pm/status.md`

**Interfaces:**
- Consumes: `workspace-pm` CLI `set-mode`, `status`, `handoff`
- Produces: `novel` 在项目组合中的模式切换结果和可验证接手入口

- [ ] **Step 1: 切换 `novel` 模式**

```bash
/Users/moon/Workspace/tools/workspace-pm/.venv/bin/workspace-pm set-mode novel safe_auto_run --home /Users/moon/Workspace/tools/workspace-pm
```

Expected: 输出 `mode=novel:safe_auto_run`

- [ ] **Step 2: 验证项目组合状态**

Run: `/Users/moon/Workspace/tools/workspace-pm/.venv/bin/workspace-pm status --home /Users/moon/Workspace/tools/workspace-pm | rg '^novel'`

Expected: 输出包含 `novel	mode=safe_auto_run	paused=False`

- [ ] **Step 3: 验证 handoff 入口**

Run: `/Users/moon/Workspace/tools/workspace-pm/.venv/bin/workspace-pm handoff novel --home /Users/moon/Workspace/tools/workspace-pm`

Expected: 输出包含：

```text
id=novel
path=/Users/moon/Workspace/projects/novel
handoff=/Users/moon/Workspace/projects/novel/pm/last_handoff.md
status=/Users/moon/Workspace/projects/novel/pm/status.md
resume=codex resume 019ed41d-6ca1-7081-93df-afcbf152bdc5
```

- [ ] **Step 4: 本任务本地提交 `workspace-pm` 侧变更**

```bash
git -C /Users/moon/Workspace/tools/workspace-pm add /Users/moon/Workspace/tools/workspace-pm/registry/portfolio.yaml
git -C /Users/moon/Workspace/tools/workspace-pm commit -m "chore: enable safe auto run for novel"
```

Expected: `workspace-pm` 仓库生成一条本地提交；不推送远端

### Task 4: 初始化 `novel` Git 仓库并绑定远端

**Files:**
- Create: `.git/`（Git 元数据目录）
- Modify: `.git/config`
- Read: `.gitignore`

**Interfaces:**
- Consumes: `git init`, `git remote add origin git@github.com:billionsheep/novel.git`
- Produces: 本地 Git 基线、远端绑定、后续可推送的大更新节奏

- [ ] **Step 1: 初始化 Git 并检查忽略规则**

Run:

```bash
git -C /Users/moon/Workspace/projects/novel init
git -C /Users/moon/Workspace/projects/novel status -sb
sed -n '1,200p' /Users/moon/Workspace/projects/novel/.gitignore
```

Expected:
- `Initialized empty Git repository`
- `git status -sb` 显示 `No commits yet`
- `.gitignore` 已包含 `.next/`、`node_modules/`、`.ai/local/`、`.ai/tmp/`、`data/app.db`、`data/exports/`、`data/runs/`

- [ ] **Step 2: 绑定远端 origin**

Run:

```bash
git -C /Users/moon/Workspace/projects/novel remote add origin git@github.com:billionsheep/novel.git
git -C /Users/moon/Workspace/projects/novel remote -v
```

Expected: `origin` 的 fetch/push 都指向 `git@github.com:billionsheep/novel.git`

- [ ] **Step 3: 建立首个本地基线提交**

Run:

```bash
git -C /Users/moon/Workspace/projects/novel add AGENTS.md README.md .ai pm docs/superpowers/specs/2026-06-29-novel-topic-factory-design.md docs/superpowers/plans/2026-06-29-novel-topic-factory-bootstrap.md package.json prisma src prompts public docs references .gitignore
git -C /Users/moon/Workspace/projects/novel commit -m "chore: bootstrap novel topic factory management baseline"
```

Expected: 成功生成首个本地提交；不执行 `git push`

- [ ] **Step 4: 验证远端和本地分支状态**

Run:

```bash
git -C /Users/moon/Workspace/projects/novel status -sb
git -C /Users/moon/Workspace/projects/novel remote -v
```

Expected:
- 工作区干净或只剩明确可接受的未跟踪文件
- `origin` 已正确绑定

### Task 5: 跑一轮非破坏性验证并形成接手基线

**Files:**
- Modify: `pm/status.md`
- Modify: `pm/task_inbox.md`
- Modify: `pm/last_handoff.md`

**Interfaces:**
- Consumes: `npm run smoke:mock`, `npm run lint`, `workspace-pm status`, `workspace-pm handoff`
- Produces: 首个可接手基线、可验证状态和下一步建议

- [ ] **Step 1: 跑 `smoke:mock`**

Run: `npm run smoke:mock`

Expected: 输出 JSON，至少包含：

```json
{
  "projectTitle": "非空字符串",
  "jobCount": 5,
  "runCount": 5,
  "draftCount": 2,
  "exportCount": 2,
  "publishCount": 1
}
```

- [ ] **Step 2: 跑 `lint`**

Run: `npm run lint`

Expected: 命令退出码为 `0`，无 lint 错误

- [ ] **Step 3: 刷新 `pm/` 的验证结论和下一步**

```diff
*** Begin Patch
*** Update File: /Users/moon/Workspace/projects/novel/pm/status.md
@@
+- updated_at: `2026-06-29T08:00:00Z`
@@
- summary: 已确认一期目标为题材工厂，按爆点强度批量测试 10-20 个方向，每个方向推进到前三章章纲后首轮判断。
+- summary: 已完成题材工厂管理基线，`smoke:mock` 与 `lint` 已通过，可进入首轮题材批次管理。
+- last_validation:
+  - `npm run smoke:mock`：PASS
+  - `npm run lint`：PASS
*** Update File: /Users/moon/Workspace/projects/novel/pm/task_inbox.md
@@
- 当前最小下一步: 补齐题材工厂批次规则、同步 `.ai/`、切换 `workspace-pm` 模式并建立 Git 基线。
+- 当前最小下一步: 建立第一批题材方向清单，逐个推进到前三章章纲，并按爆点强度做首轮筛选。
*** Update File: /Users/moon/Workspace/projects/novel/pm/last_handoff.md
@@
- next_step: 先完成 `pm/`、`.ai/`、`workspace-pm`、Git 四层基线，再开始批次化推进题材。
+- next_step: 从第一批 10-20 个方向开始，按“候选 -> 建项目 -> 前三章章纲 -> 继续 / 观察 / 淘汰”推进。
*** End Patch
```

- [ ] **Step 4: 本任务本地提交**

```bash
git -C /Users/moon/Workspace/projects/novel add pm
git -C /Users/moon/Workspace/projects/novel commit -m "docs: record validated topic factory baseline"
```

Expected: 形成“首个可接手基线”的本地提交；不推送远端

## Self-Review

- Spec coverage:
  - `pm/` 管理骨架：Task 1
  - `.ai/` 同步：Task 2
  - `workspace-pm` 切 `safe_auto_run`：Task 3
  - Git 初始化与远端绑定：Task 4
  - 非破坏性验证与 handoff 基线：Task 5
- Placeholder scan:
  - 已去除 `TODO`、`TBD`、占位省略号和动态时间戳占位符
- Type consistency:
  - `pm/` 文件名、`workspace-pm` 模式名 `safe_auto_run`、远端 `git@github.com:billionsheep/novel.git`、验证命令 `npm run smoke:mock` / `npm run lint` 在所有任务中保持一致
