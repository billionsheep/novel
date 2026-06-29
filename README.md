# 小说生产台 V1

本项目是一个本地单人使用的小说生产工作台，形态为 `Next.js` 单体 Web 应用，配一个独立 `worker` 进程。首版重点是把“选题到导出”的主链路稳定跑通，不做自动发布，不做多账号，不做漫剧链路。

如果你想先看“这个产品整体到底是什么、有没有价值、适合谁”，优先看 [docs/产品总览.md](docs/产品总览.md)。

## 当前能做什么

- 输入种子方向，排队生成 `5-10` 个候选选题
- 采纳候选并创建小说项目
- 维护世界观、角色卡、禁区、风格样例
- 生成项目摘要、前几章章纲、章节草稿和章节元信息
- 同章保留多个草稿版本，并选择一个正式稿
- 对草稿做基础检查并记录审稿状态
- 导出 `generic.md` 和 `fanqie.txt`
- 记录人工发布状态
- 一键创建演示项目，不配模型也能先体验页面与导出链路
- 支持 `mock://local` 本地演示模型，不接外部 API 也能跑 AI 队列
- 提供 `npm run smoke:mock` 自动闭环验证

## 技术架构

- Web：`Next.js 16` + `React 19` + `TypeScript`
- 数据层：`Prisma` + `SQLite`
- AI 接入：单个 `OpenAI 兼容` 模型入口
- 后台任务：本地 `worker` 轮询 `generation_jobs`
- 文件落盘：
  - `data/app.db`
  - `data/exports/<projectKey>/`
  - `data/runs/<jobId>/`

## 快速启动

1. 安装依赖

```bash
npm install
```

2. 生成 Prisma Client 并建表

```bash
npm run db:generate
npm run db:push
```

3. 启动 Web

```bash
npm run dev
```

4. 另开一个终端启动 Worker

```bash
npm run worker
```

5. 可选：跑一轮本地闭环自测

```bash
npm run smoke:mock
```

6. 打开本地页面

- [http://127.0.0.1:3000](http://127.0.0.1:3000)
- 默认会跳到 `/topics`

## 使用流程

### 真正生产流程

1. 进入 `/settings/model` 配置模型
2. 在 `/topics` 输入种子词，生成候选选题
3. 采纳候选为项目，进入 `/projects/[id]`
4. 在 `/projects/[id]/bible` 补设定与角色卡
5. 在 `/projects/[id]/planning` 生成或编辑章纲
6. 在 `/projects/[id]/drafts` 生成多个草稿版本并选正式稿
7. 在 `/projects/[id]/exports` 导出 `txt/md` 并登记发布记录

### 演示流程

如果你暂时不想接真实模型，有两种方式：

1. 直接点击页面里的“创建演示项目”，系统会自动塞入：

- 一个示例项目
- 基础设定与角色卡
- 前 3 章章纲
- 第 1 章两个草稿版本
- 一个已选中的正式稿

这样你可以直接体验审稿、导出和发布记录页面。

2. 去 `/settings/model` 把 `Base URL` 设为 `mock://local`

- 这会启用内置 Mock 模型
- 不需要 API key
- 可以真实跑通：`选题 -> 摘要 -> 章纲 -> 草稿 -> 元信息`
- 配合 `npm run smoke:mock` 可以自动验证最小闭环

## 页面总览

- `/topics`：选题池与最近任务
- `/projects`：项目列表、手工建项目、演示项目入口
- `/projects/[id]`：项目概览与最近任务
- `/projects/[id]/bible`：世界观、角色卡、禁区、风格样例
- `/projects/[id]/planning`：章纲与章节卡
- `/projects/[id]/drafts`：草稿版本、检查结果、正式稿选择
- `/projects/[id]/exports`：导出历史与发布记录
- `/settings/model`：模型配置

## 验证命令

```bash
npm run lint
npm run build
npm run smoke:mock
```

`smoke:mock` 会自动完成：

1. 切换到 `mock://local`
2. 生成选题候选
3. 采纳为项目
4. 补设定与角色卡
5. 生成摘要
6. 生成前 3 章章纲
7. 为第 1 章生成两个草稿版本
8. 选中最新版本
9. 生成元信息
10. 导出 `fanqie.txt`
11. 记录发布状态

## 数据目录

```text
data/
├─ app.db
├─ exports/
│  └─ <projectKey>/
└─ runs/
   └─ <jobId>/
```

- `app.db`：项目、设定、章纲、草稿、任务、导出、发布记录
- `exports/`：导出的 `generic.md` 和 `fanqie.txt`
- `runs/`：每次 AI 任务的输入快照、原始响应、错误信息

## 当前边界

- 首版是本机单用户产品，没有登录与权限系统
- 发布层只做“导出 + 人工发布 + 发布记录”
- 不做自动发文、热点抓取、浏览器自动化
- 不做向量检索与开放式 Agent
- worker 当前采用保守的串行执行策略，优先保证上下文稳定
