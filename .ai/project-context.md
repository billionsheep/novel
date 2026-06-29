# 项目背景

## 产品定位

这是一个本地单人使用的“小说生产台”，不是发文机器人。首版目标是把下面这条链路稳定跑通：

`选题候选 -> 建项目 -> 补设定 -> 出章纲 -> 出草稿 -> 审稿 -> 导出 -> 记发布`

AI 负责给出候选和内容草稿，最终拍板仍然由作者完成。

## 当前实现状态

- 当前已经落地为 `Next.js App Router` 单体 Web 应用
- 已经接入 `Prisma + SQLite`
- 已经有独立 `worker` 进程处理 AI 任务
- 已经有项目、设定、章纲、草稿、导出、发布记录的页面和 API
- 已经具备本地导出与运行时快照落盘能力
- 当前仓库已经是 Git 仓库，且已存在本地基线提交；`git status`、`git diff` 与本地历史查看可用，但是否推送远端仍取决于任务约束

## 技术栈

- 前端与 API：`Next.js 16` + `React 19` + `TypeScript`
- 数据访问：`Prisma 7`
- 数据库：`SQLite`
- 本地文件存储：Node.js `fs/promises`
- 任务执行：`tsx` 运行的本地 worker
- 模型接口：单个 `OpenAI 兼容` 入口，额外支持 `mock://local` 本地演示模式

## 运行形态

- `web`：页面和 Route Handlers
- `worker`：轮询 `generation_jobs` 并执行 AI 生成
- `smoke:mock`：不依赖外部模型，直接跑一轮最小闭环验证

默认本地启动后：

- Web 地址通常为 `http://127.0.0.1:3000`
- Worker 没有独立端口，只打印终端日志

## 核心目录

```text
src/
├─ app/          # 页面与 Route Handlers
├─ lib/          # Prisma、文件落盘、通用工具
├─ modules/      # projects / topics / generation / planning / export 等业务模块
└─ worker/       # worker 入口

prisma/
└─ schema.prisma

prompts/
└─ *.txt         # 固定 Prompt 模板

references/
├─ role-cards/   # 外部角色卡、写作人格、润色策略
├─ alternatives/ # 暂不接入主流程的备选路线
├─ upstream-projects/
└─ notes/

data/
├─ app.db
├─ exports/
└─ runs/
```

## 数据落盘约定

- `data/app.db`
  - 存结构化数据：项目、角色卡、章纲、草稿、任务、导出、发布记录
- `data/exports/<projectKey>/`
  - 存最终导出的 `generic.md` 和 `fanqie.txt`
- `data/runs/<jobId>/`
  - 存每次生成任务的输入快照、上下文、原始响应、错误日志

当前仍保留 `data/projects/` 空目录，属于早期规划遗留，现阶段不参与运行。

## 主要模块

- `projects`
  - 项目基础信息、项目列表、项目状态
- `topics`
  - 输入种子词，生成并采纳候选选题
- `story-bible`
  - 世界观、术语、禁区、风格样例、角色卡
- `planning`
  - 项目摘要、章节计划、章节卡
- `generation`
  - Prompt、上下文组装、模型调用、任务队列、worker
- `review`
  - 基础检查、版本选择、审稿状态
- `export`
  - `generic.md` / `fanqie.txt` 导出
- `publish`
  - 人工发布记录
- `references`
  - 存外部角色卡、开源项目、参考笔记，供后续吸收进主流程

## 当前边界

- 首版只支持本机单用户
- 不做登录鉴权
- 不做浏览器自动发文
- 不做热点自动抓取
- 不做向量检索和开放式 Agent
- 不做漫剧和视频生产链路
