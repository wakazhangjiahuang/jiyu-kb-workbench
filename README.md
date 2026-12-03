# 技域 (JIYU) — 双独立链接 GitHub 知识库与 MCP 工作台

<p align="left">
  <img src="./assets/brand/jiyu-logo-light.svg" alt="技域 JIYU Logo" height="44" />
</p>

一套前后端彻底解耦、单一数据源驱动的 **GitHub 知识库双界面系统**：
- **链接 1（对外独立品牌展示页 / 仓库右侧边栏主链接）**：`https://wakazhangjiahuang.github.io/jiyu-kb-workbench/` — 极简瑞士编辑排版、零后台杂质，专注样张画廊、A/B 变体对照与变量在线试炼。
- **链接 2（对内知识检索与 MCP 工作台）**：`https://wakazhangjiahuang.github.io/jiyu-kb-workbench/workbench/` — 多维筛选、双链图谱、JSON-RPC 2.0 协议控制台与 AI 端点清单。

## 一、 仓库目录结构

```text
jiyu-kb-workbench/
├── index.html                           # [链接 1] 技域对外独立品牌展示页
├── workbench/index.html                 # [链接 2] 知识检索与 MCP 协议工作台
├── assets/brand/                        # 「技域」品牌矢量 Logo 套件 (浅色/深色/图标/Favicon)
├── domains/                             # 资产源文件（唯一需要日常编辑的目录）
│   ├── prompt-atlas/                    # 视觉提示词资产 (PA-001 ~ PA-004)
│   └── spoken-script/                   # 口播结构资产 (SCR-001 ~ SCR-002)
├── registries/                          # CI 自动编译生成的静态只读索引 (index.json / items/*.json / bundle.js)
├── scripts/build-registry.mjs           # 零依赖 Node.js 18+ 编译脚本与 CI 契约门禁
├── mcp-server/                          # 零依赖本地 stdio MCP Server (直连 Cursor/Claude/OpenClaw)
├── ai-skills/                           # Gemini Skill 与 ChatGPT Custom GPT 直连配置包
│   ├── gemini/SKILL.md                  # Gemini Skill / Gem 系统指令
│   └── chatgpt-gpt/                     # ChatGPT Custom GPT 指令 + OpenAPI 3.1.0 Schema
├── .github/workflows/deploy-pages.yml   # Push 到 main 自动校验、编译并发布双页面
├── DEPLOY_PROMPT.md                     # 发给 GPT / Codex / Cursor 的一键部署与边栏链接 Prompt
├── AI_SKILL_INTEGRATION.md              # Gemini / ChatGPT Skill 与 MCP 接入指南
└── workbench.config.json                # 品牌、仓库路径、强调色与筛选维度配置
```

## 二、 3 分钟部署到 GitHub（生成 2 个独立在线链接）

1. 将解压后的全部文件推送到仓库根目录（或直接使用 [`DEPLOY_PROMPT.md`](./DEPLOY_PROMPT.md) 交给 GPT / Agent 自动完成）：
   ```bash
   git init
   git add .
   git commit -m "chore: init JIYU dual-surface kb workbench"
   git branch -M main
   git remote add origin https://github.com/wakazhangjiahuang/jiyu-kb-workbench.git
   git push -u origin main
   ```
2. 打开仓库 **Settings -> Pages -> Build and deployment -> Source**，选择 **GitHub Actions**。
3. 等待 Actions 绿灯通过，即可获得两个独立链接：
   - 对外品牌展示页：`https://wakazhangjiahuang.github.io/jiyu-kb-workbench/`
   - 知识检索与 MCP 台：`https://wakazhangjiahuang.github.io/jiyu-kb-workbench/workbench/`

## 三、 在 GitHub 仓库右侧边栏「关于（About）」显示展示链接

GitHub Pages 部署成功后不会自动写入右侧边栏，任选以下一种方式即可挂出：

- **网页端（10 秒）**：进入仓库主页 → 点击右侧 **「关于（About）」** 旁的齿轮图标（⚙️）→ 勾选 **「Use your GitHub Pages website」**（或填入 `https://wakazhangjiahuang.github.io/jiyu-kb-workbench/`）→ 点击 **Save changes**。
- **命令行（`gh` CLI）**：
  ```bash
  gh repo edit wakazhangjiahuang/jiyu-kb-workbench \
    --homepage "https://wakazhangjiahuang.github.io/jiyu-kb-workbench/" \
    --description "技域 (JIYU) — 双独立链接 GitHub 知识库（对外品牌展示页 + 知识检索与 MCP 工作台）"
  ```

## 四、 连接 Gemini 与 ChatGPT 作为你的专属资料整理 Skill

详见仓库内的 [`AI_SKILL_INTEGRATION.md`](./AI_SKILL_INTEGRATION.md)，包含：
- **Gemini（Gem / Skill）**：直接导入 `ai-skills/gemini/SKILL.md`，日后丢进零散资料即可一键生成 CI 合规的 `domains/*.md`。
- **ChatGPT（Custom GPT Actions）**：粘贴 `ai-skills/chatgpt-gpt/instructions.md` 并导入 `openapi.json`，无需后端服务器即可让 GPT 实时读取你的 GitHub Pages 知识库。
- **本地 Agent / Cursor / OpenClaw（MCP）**：使用 `mcp-server/mcp-config.example.json` 一键挂载本地 `stdio` MCP 服务。


## 资料重构与知识网站生成 Skill

- [Skill 入口](skills/jiyu-knowledge-workbench/SKILL.md)：深度整理附件与 GitHub 资料，选择模板，生成完整内容页、检索工作台，并执行授权的仓库部署与 URL 验收。
- [资料与模板路由](skill-library.json)：指向本版本规则、模板资源及构建程序。
- [生成器实际示例](https://wakazhangjiahuang.github.io/jiyu-kb-workbench/examples/knowledge-workbench/)：构造资料示例，包含完整内容、检索、详情开关和本浏览器核对记录。

现有技域展示页和存量知识仍保持原入口。示例核对记录仅保存在本浏览器，不是团队在线同步。
