# 协作规则

## 当前优先原则

- 先保证主链路稳定可用，再扩展自动化能力
- AI 生成必须留痕，禁止覆盖旧稿
- 导出与发布只基于 `selected` 正式稿
- 优先修局部问题，不随意改动模块边界

## 当前变更边界

- 不擅自引入新的数据库、中间件或外部服务
- 不实现自动发布、风控绕过、活体验证相关能力
- 不删除 `data/` 下真实运行数据，除非用户明确要求重置
- 不删除 `novel-scaffold/`，这是当前仓库里的脚手架遗留目录，需用户确认后再清理

## 推荐验证命令

- `npm run db:generate`
- `npm run db:push`
- `npm run lint`
- `npm run build`
- `npm run dev`
- `npm run worker`
- `npm run smoke:mock`

如果只是验证页面是否可开，优先用：

- 打开 `/topics`
- 打开 `/projects`
- 打开 `/settings/model`

## 开发时必须同步的文档

当以下内容变化时，同步更新 `.ai/`：

- 运行命令
- 数据落盘目录
- 模型配置方式
- 页面路由结构
- 导出规则
- 重大架构决策

重点文件：

- `.ai/project-context.md`
- `.ai/workflow.md`
- `.ai/tracker.md`
- `.ai/runbook.md`
- `.ai/decisions.md`

## 已知注意事项

- 当前仓库已建立本地 Git 基线提交，可使用 `git status`、`git diff` 和提交历史辅助追踪变更；如需推送仍应按任务要求单独确认
- `worker` 不启动时，所有 AI 任务都会停留在 `queued`
- 模型配置保存在数据库 `app_settings` 表里，不在 `.env` 中维护
- 模型接口需要兼容 `OpenAI /chat/completions` 响应格式
- 将 `baseUrl` 设为 `mock://local` 时，会启用内置本地 mock 模型
