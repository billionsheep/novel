# novel task inbox

- updated_at: `2026-06-29T00:00:00+08:00`
- 当前最小下一步: 补齐题材工厂批次规则、同步 `.ai/`、切换 `workspace-pm` 模式并建立 Git 基线。
- 交付口径:
  - 单个方向只推进到前三章章纲
  - 首轮只按爆点强度做 `继续 / 观察 / 淘汰`
- 风险:
  - 不要把范围扩成短剧专用系统
  - 不要在无基线时直接推送远端
- 验证命令:
  - `npm run smoke:mock`
  - `npm run lint`
  - `/Users/moon/Workspace/tools/workspace-pm/.venv/bin/workspace-pm status --home /Users/moon/Workspace/tools/workspace-pm | rg '^novel'`
