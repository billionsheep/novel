# 固定工作流

```mermaid
flowchart LR
    T["选题种子"] --> J1["generation_jobs: topic_candidates"]
    J1 --> W["worker"]
    W --> TC["topic_candidates"]
    TC --> P["采纳为项目"]
    P --> B["设定库 / 角色卡"]
    B --> J2["story_summary / chapter_plan"]
    J2 --> W
    W --> CP["chapter_plans"]
    CP --> J3["chapter_draft"]
    J3 --> W
    W --> D["chapter_drafts 多版本"]
    D --> R["人工审稿 + 基础检查 + 选中正式稿"]
    R --> J4["chapter_metadata"]
    J4 --> W
    R --> E["export_artifacts"]
    E --> PL["publish_records"]
```

## 首版流程说明

首版不做开放式 Agent，固定按下面顺序推进：

1. 输入选题种子
2. 生成候选选题
3. 采纳一个候选并建项目
4. 维护世界观、角色卡、禁区、风格样例
5. 生成项目摘要
6. 生成前几章章纲
7. 生成章节草稿
8. 审阅多个版本并选择正式稿
9. 为正式稿生成标题/简介/标签建议
10. 导出 `generic.md` 与 `fanqie.txt`
11. 手工发布并登记记录

## 每一步的输入输出

| 阶段 | 输入 | 输出 | 数据位置 |
| --- | --- | --- | --- |
| 候选选题 | `seedText`、`batchSize` | `topic_candidates` | `topic_candidates` 表 |
| 采纳建项 | 候选或手工输入 | `novel_projects` | `novel_projects` 表 |
| 设定维护 | 世界观、角色、术语、禁区 | `story_bible_items`、`character_cards` | 数据库 |
| 项目摘要 | 项目与设定上下文 | `logline`、`summary` | `novel_projects` |
| 章节计划 | 项目摘要、角色、当前范围 | `chapter_plans` | `chapter_plans` |
| 草稿生成 | 当前章纲、前情摘要、风格规则 | `chapter_drafts` | `chapter_drafts` |
| 元信息 | 已选中的章节草稿 | `metadataJson` | `chapter_drafts` |
| 导出 | `selectedDraft` | `generic.md`、`fanqie.txt` | `data/exports/<projectKey>/` |
| 发布记录 | 平台、状态、备注 | `publish_records` | 数据库 |

## 任务类型

所有 AI 动作都进入 `generation_jobs` 队列，目前固定支持：

- `TOPIC_CANDIDATES`
- `STORY_SUMMARY`
- `CHAPTER_PLAN`
- `CHAPTER_DRAFT`
- `CHAPTER_METADATA`

每次执行都会创建 `generation_runs`，并在 `data/runs/<jobId>/` 留下：

- 输入快照
- Prompt 内容
- 上下文快照
- 原始响应
- 错误信息

## 正式稿规则

- 同一章节可以有多个 `chapter_drafts`
- 每个章节只能有一个 `selectedDraft`
- 导出、发布记录、章节摘要都只基于 `selectedDraft`
- 重新生成草稿时，旧版本不能被覆盖

## 演示路径

如果不想先配置模型，可以使用“创建演示项目”入口，直接得到：

- 1 个示例项目
- 若干设定和角色卡
- 前 3 章章纲
- 第 1 章两个草稿版本
- 1 个已选中的正式稿

这样可以直接验证审稿、导出和发布记录链路。
