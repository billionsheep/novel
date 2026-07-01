# 本地数据目录

本目录是运行时真实落盘位置。

## 当前结构

```text
data/
├─ app.db
├─ exports/
│  └─ <projectKey>/
├─ runs/
│  └─ <jobId>/
└─ projects/
```

## 含义说明

- `app.db`
  - `SQLite` 数据库，保存项目、选题候选、设定、角色卡、章纲、草稿、任务、导出记录、发布记录
- `exports/<projectKey>/`
  - 导出的 `chapter-0001-*.generic.md`
  - 导出的 `chapter-0001-*.fanqie.txt`
- `runs/<jobId>/`
  - 单次任务的输入快照
  - 原始响应
  - 错误信息
- `projects/`
  - 早期规划遗留的空目录，当前版本不使用

## 清理提醒

- 不要随意删除 `app.db`
- 不要随意删除真实项目的 `exports/`
- 排障前尽量保留 `runs/`
