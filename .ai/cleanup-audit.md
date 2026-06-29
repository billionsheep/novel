# 清理审计

## 当前结论

当前仓库已经有实际运行产物，清理时不能再按“空目录”处理。

## 运行产物

- `.next/`
  - Next.js 构建与开发缓存，可重建
- `node_modules/`
  - 依赖目录，可重装
- `data/app.db`
  - 真实数据库，不可随意删除
- `data/exports/`
  - 已导出的稿件，不可随意删除
- `data/runs/`
  - 任务快照与错误记录，排障时有价值

## 特别注意

- `novel-scaffold/` 是初始化阶段留下的脚手架目录，目前未接入主应用
- 该目录能删，但属于文件删除行为，删除前应先征得用户确认

## 清理原则

- 保留 `.ai/` 稳定文档
- 保留 `data/` 下真实运行数据
- `.next/` 和 `node_modules/` 属于可再生目录，可按需清理
- 不把 API key、Cookie、账户数据写入仓库

## 高风险目录提醒

- `data/app.db`
- `data/exports/`
- `data/runs/`
- `.env`
- `novel-scaffold/` 删除前需确认
