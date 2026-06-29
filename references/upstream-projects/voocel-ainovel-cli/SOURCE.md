# SOURCE

## 基本信息

- 项目名：`voocel/ainovel-cli`
- 来源链接：`https://github.com/voocel/ainovel-cli`
- License：`Apache-2.0`
- 技术栈：`Go`
- 观察日期：`2026-06-22`

## 官方定位

仓库 README 的定位是：

> “全自动 AI 长篇小说创作引擎。Coordinator 在一次 Prompt 里驱动 Architect / Writer / Editor 三个子代理完成整本书的创作，Host 只做启动、恢复和观察。从一句话需求到完整小说，全程无需人工干预。”

## 从公开资料确认到的重点

- 多智能体协作：`Coordinator / Architect / Writer / Editor`
- LLM 驱动长循环
- Step 级断点恢复
- 卷弧双层滚动规划
- 相关章节智能推荐
- 自适应上下文策略
- 七维质量评审
- 用户实时干预
- TUI 入口
- 多模型支持

## 相关文档

- README
- `docs/architecture.md`
- `docs/context-management.md`
- `docs/observability.md`
- `rules.md.example`
