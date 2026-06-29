# 开源项目收录区

这个目录用于存放后续引入、拆解或评估的开源项目资料。

目标不是盲目收集，而是为主系统筛选真正值得吸收的能力。

当前已收录方向：

- `linuxdo-shortdrama-vibecoding/`：来自 Linux.do 的短剧生产台思路，当前状态 `pilot`
- `voocel-ainovel-cli/`：自动长篇小说生成引擎参考项目，当前状态 `pilot`

## 建议收录方式

每个项目建议单独建一个目录，例如：

```text
references/upstream-projects/project-name/
├─ SOURCE.md
├─ EVALUATION.md
└─ NOTES.md
```

## 最少记录内容

### `SOURCE.md`

- 项目名
- 来源链接
- License
- 最近更新时间
- 主要解决什么问题

### `EVALUATION.md`

- 适合接入哪个模块
- 对当前主线有没有帮助
- 集成难度
- 风险
- 当前状态：
  - `active`
  - `pilot`
  - `backup`
  - `rejected`

### `NOTES.md`

- 你自己的观察
- 试跑结论
- 值得抄的设计
- 不该抄的部分

## 当前筛选优先级

优先收：

- 状态管理
- 长篇写作一致性检查
- 文本多版本融合
- 本地检索/RAG
- 发布适配层

不优先收：

- 一键整本生成
- 重度依赖人工拷贝粘贴的脚本流
- 强绑定单一模型平台的仓库
- 主要围绕灰色自动化的项目
