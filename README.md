# 技域 (JIYU) — 双独立链接 GitHub 知识库与 MCP 工作台

<p align="left">
  <img src="./assets/brand/jiyu-logo-light.svg" alt="技域 JIYU Logo" height="44" />
</p>

一套前后端彻底解耦、单一数据源驱动的 **GitHub 知识库双界面系统**：
- **链接 1（对外独立品牌展示页）**：`https://<你的用户名>.github.io/<仓库名>/` — 极简瑞士编辑排版、零后台杂质，专注样张画廊、A/B 变体对照与变量在线试炼。
- **链接 2（对内知识检索与 MCP 工作台）**：`https://<你的用户名>.github.io/<仓库名>/workbench/` — 多维筛选、双链图谱、JSON-RPC 2.0 协议控制台与 AI 端点清单。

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
└── workbench.config.json                # 品牌、仓库路径、强调色与筛选维度配置
```

## 二、 3 分钟部署到 GitHub（生成 2 个独立在线链接）

1. 在 GitHub 新建仓库（例如 `jiyu-kb-workbench`），将 `workbench.config.json` 与 `ai-skills/chatgpt-gpt/openapi.json` 中的仓库名替换为你的实际仓库名。
2. 在解压后的根目录执行：
   ```bash
   git init
   git add .
   git commit -m "chore: init JIYU dual-surface kb workbench"
   git branch -M main
   git remote add origin https://github.com/wakazhangjiahuang/<你的仓库名>.git
   git push -u origin main
   ```
3. 打开仓库 **Settings -> Pages -> Build and deployment -> Source**，选择 **GitHub Actions**。
4. 等待 Actions 绿灯通过，即可获得两个独立链接：
   - 对外品牌展示页：`https://wakazhangjiahuang.github.io/<你的仓库名>/`
   - 知识检索与 MCP 台：`https://wakazhangjiahuang.github.io/<你的仓库名>/workbench/`

## 三、 连接 Gemini 与 ChatGPT 作为你的专属资料整理 Skill

详见仓库内的 [`AI_SKILL_INTEGRATION.md`](./AI_SKILL_INTEGRATION.md)，包含：
- **Gemini（Gem / Skill）**：直接导入 `ai-skills/gemini/SKILL.md`，日后丢进零散资料即可一键生成 CI 合规的 `domains/*.md`。
- **ChatGPT（Custom GPT Actions）**：粘贴 `ai-skills/chatgpt-gpt/instructions.md` 并导入 `openapi.json`，无需后端服务器即可让 GPT 实时读取你的 GitHub Pages 知识库。
- **本地 Agent / Cursor / OpenClaw（MCP）**：使用 `mcp-server/mcp-config.example.json` 一键挂载本地 `stdio` MCP 服务。
