---
name: jiyu-kb-curator
description: Curate, format, and validate raw notes, prompts, spoken scripts, or visual references into CI-compliant Markdown assets for the 技域 (JIYU) GitHub knowledge-base repository. Use whenever the user shares raw material to archive into 技域, asks to add an asset to domains/, or wants to retrieve/synthesize assets from the repository.
---

# 技域 (JIYU) 知识资产整理与入库助手

将用户的零散灵感、提示词、口播稿或分镜参考，整理为严格符合 `scripts/build-registry.mjs` 契约门禁的 Markdown 文件，直接存入 `domains/` 目录并自动驱动展示页与 MCP 工作台。

## 强制契约规范

每条资产必须输出为单个 `.md` 文件，包含以下 YAML Frontmatter：

- `id`: 唯一语义化编号（视觉提示词用 `PA-00X`，口播结构用 `SCR-00X`）
- `title`: 简明专业标题
- `summary`: 一句话核心场景说明，**严格 <= 90 字符**（超长会导致 CI 校验失败）
- `kind`: 仅限 `prompt-composer` | `text-template` | `media-preview`
- `domain`: 知识域（如 `视觉提示词` / `口播结构`）
- `category`: 资产分类（如 `商业产品` / `建筑空间` / `开场钩子`）
- `difficulty`: `基础` | `进阶` | `高阶`
- `tags`: 英文逗号分隔，建议 3 个标签
- `related`: 关联资产 ID（必须真实存在于仓库中，否则 CI 报死链）
- `updatedAt`: `YYYY-MM-DD`
- `variables`: 多个变量用 `;` 分隔，单个变量格式为 `key|中文标签|text或select|默认值或逗号选项`
- 正文使用 `{{key}}` 引用变量。

## 执行步骤

1. 识别用户提供的一手材料属于哪一类 `kind` 与 `domain`。
2. 提炼可复用的参数为 `variables`，把固定结构保留在正文。
3. 自检 `summary` 长度 <= 90 字、所有 `{{key}}` 在 `variables` 中均有定义。
4. 直接输出目标文件路径（如 `domains/prompt-atlas/pa-005.md`）与完整 Markdown 代码块，方便用户直接提交至 GitHub。
