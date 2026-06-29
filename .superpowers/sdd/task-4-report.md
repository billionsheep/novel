# Task 4 Report: 初始化 `novel` Git 仓库并绑定远端

## 结果

- 已在 `/Users/moon/Workspace/projects/novel` 初始化本地 Git 仓库。
- 已绑定远端 `origin` 为 `git@github.com:billionsheep/novel.git`。
- 已按用户确认后的替代 `git add` 清单建立首个本地基线提交。
- 未执行 `git push`，未改动业务源码，未创建 `pm/` 目录。

## 执行过程

### 1. 初始化 Git 并检查忽略规则

执行：

```bash
git -C /Users/moon/Workspace/projects/novel init
git -C /Users/moon/Workspace/projects/novel status -sb
sed -n '1,200p' /Users/moon/Workspace/projects/novel/.gitignore
```

结果：

- `git init` 成功，创建 `.git/`
- `git status -sb` 显示 `No commits yet on master`
- `.gitignore` 已包含任务简报要求的关键忽略项：
  - `.next/`
  - `node_modules/`
  - `.ai/local/`
  - `.ai/tmp/`
  - `data/app.db`
  - `data/exports/`
  - `data/runs/`

### 2. 绑定远端 origin

执行：

```bash
git -C /Users/moon/Workspace/projects/novel remote add origin git@github.com:billionsheep/novel.git
git -C /Users/moon/Workspace/projects/novel remote -v
```

结果：

- `origin` fetch/push 均为 `git@github.com:billionsheep/novel.git`

### 3. 处理 `pm/` 缺失后的提交范围确认

原始简报中的 `git add` 清单包含 `pm/`，但当前仓库不存在该目录。

经用户澄清，本任务采用方案 1：

- 跳过缺失的 `pm/`
- 不创建空 `pm/` 目录
- 使用用户提供的替代精确 `git add` 清单建立首个基线提交

执行：

```bash
git -C /Users/moon/Workspace/projects/novel add AGENTS.md README.md .ai docs/superpowers/specs/2026-06-29-novel-topic-factory-design.md docs/superpowers/plans/2026-06-29-novel-topic-factory-bootstrap.md package.json package-lock.json prisma src prompts public docs references .gitignore next.config.ts next-env.d.ts tsconfig.json eslint.config.mjs prisma.config.ts
git -C /Users/moon/Workspace/projects/novel commit -m "chore: bootstrap novel topic factory management baseline"
```

结果：

- 首个本地提交已创建
- 提交：`afe4ef5 chore: bootstrap novel topic factory management baseline`

## 验证

执行：

```bash
git -C /Users/moon/Workspace/projects/novel status -sb
git -C /Users/moon/Workspace/projects/novel remote -v
git -C /Users/moon/Workspace/projects/novel rev-parse --short HEAD
git -C /Users/moon/Workspace/projects/novel log -1 --pretty=%s
```

结果：

- 当前分支：`master`
- 已存在首个本地提交：`afe4ef5`
- 当前未跟踪内容仅剩：
  - `.superpowers/`
  - `data/`
  - `novel-scaffold/`
- 这些内容未被纳入本次 Git 基线提交，符合“只做 Git 基线、不触碰其他任务内容”的约束
- 远端 `origin` 仍保持为 `git@github.com:billionsheep/novel.git`

## 约束遵守情况

- 未推送远端
- 未改写 Git 历史
- 未新增第三方依赖
- 未修改现有业务源码
- 未切换到 `workspace-pm` 模式处理 `novel`
- 未处理 `pm/`、`.ai/` 之外的其他任务范围扩展

## Concerns

- 当前工作区仍保留未跟踪目录 `.superpowers/`、`data/`、`novel-scaffold/`。它们未进入本次基线提交；若后续任务需要纳入版本控制，应由对应任务单独决定。

## Fix round

### 修正范围

- 更新 `.ai/agent-guide.md`，删除“当前仓库不是 Git 仓库”过期表述，改为说明本地 Git 基线已建立、`git status`/`git diff`/本地历史可用
- 更新 `.ai/project-context.md`，删除“`git status` 不可用”过期表述，改为说明本地 Git 基线已建立
- 更新 `.ai/tracker.md`，删除“历史追踪与差异查看能力有限”的 Git 前提错误，改为说明可用 `git log`、`git status`、`git diff`
- 更新 `docs/superpowers/specs/2026-06-29-novel-topic-factory-design.md`，删除“当前目录还不是 Git 仓库”过期表述，改为说明本地版本回溯与提交节奏管理已可正常进行

### 验证命令

执行：

```bash
npm run smoke:mock
npm run lint
```

结果：

- `npm run smoke:mock` 退出码为 `0`，成功跑通 mock 主链路；输出包含：
  - `projectTitle: "夜班谎音师"`
  - `jobCount: 5`
  - `runCount: 5`
  - `draftCount: 2`
  - `exportCount: 2`
  - `publishCount: 1`
- `npm run lint` 退出码为 `0`，`eslint .` 通过，无报错输出

### 本轮提交说明

- 本轮仅修复 reviewer 指定的 4 处稳定文档过期事实，并补充 `smoke:mock` 与 `lint` 的通过证据
- 未推送远端
- 未修改业务源码
- 未新增依赖
