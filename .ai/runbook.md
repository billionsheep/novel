# Runbook

## 日常启动

首次启动或 Prisma 模型变更后：

```bash
npm run db:generate
npm run db:push
```

启动 Web：

```bash
npm run dev
```

启动 Worker：

```bash
npm run worker
```

运行无外部依赖的闭环验证：

```bash
npm run smoke:mock
```

## 推荐访问路径

- `/topics`
- `/projects`
- `/settings/model`

## 健康检查

### Web

- 页面能正常打开
- 表单能提交并跳转
- 没有 500 错误

### Worker

- 启动后无 Prisma 连接错误
- 有任务时会把 `generation_jobs` 从 `queued` 推进到最终状态
- 失败任务会写入 `lastError`

### 数据目录

启动后至少应存在：

```text
data/
├─ app.db
├─ exports/
└─ runs/
```

## 演示验证

不接模型时：

1. 打开 `/projects`
2. 点击“创建演示项目”
3. 进入该项目的 `草稿` 和 `导出` 页面
4. 导出第 1 章并登记一条发布记录

如果想验证真实 AI 队列，但又不想配置外部模型：

1. 去 `/settings/model`
2. 点击“启用本地 Mock 模型”
3. 回到 `/topics` 跑一轮候选生成
4. 或直接执行 `npm run smoke:mock`

接真实模型时：

1. 去 `/settings/model` 配置 `baseUrl`、`apiKey`、`model`
2. 去 `/topics` 生成候选选题
3. 采纳一个候选并进入项目
4. 去 `设定库` 补角色和禁区
5. 去 `章纲` 生成前几章计划
6. 去 `草稿` 生成正文版本
7. 设为正式稿后去 `导出`

## 常见问题

### 任务一直停在 `queued`

- 检查 `worker` 是否已经启动
- 检查 worker 终端是否报错

### 任务变成 `failed`

- 去任务列表查看错误
- 确认模型接口是否兼容 `OpenAI /chat/completions`
- 确认 `apiKey`、`model`、`baseUrl` 是否配置正确
- 如果只是验证本地流程，可切换到 `mock://local`
- 可在页面上点击“重试任务”

### 页面打开报数据库错误

- 重新执行 `npm run db:push`
- 确认 `data/app.db` 可写

### 导出失败

- 确认该章节已经选择正式稿
- 确认 `data/exports/` 可写

## 非破坏性重置建议

如果只想清空演示数据或重新跑一轮，优先手动备份以下内容：

- `data/app.db`
- `data/exports/`
- `data/runs/`

当前没有提供自动重置脚本，避免误删真实稿件。
