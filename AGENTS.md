# Project AI Agent Instructions

AI 开发上下文维护在 `.ai/`。

开始工作前优先阅读：

1. `.ai/project-context.md`
2. `.ai/agent-guide.md`
3. `.ai/workflow.md`
4. `.ai/tracker.md`
5. `.ai/decisions.md`

核心规则：

- 优先做小步、可回滚修改，不覆盖未确认的用户变更。
- 不提交 secrets、`.env`、数据库、运行数据或本地缓存。
- 变更运行命令、目录结构、数据落盘方式、发布流程时，同步更新 `.ai/`。
