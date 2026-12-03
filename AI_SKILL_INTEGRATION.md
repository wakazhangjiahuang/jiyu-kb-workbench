# 技域 (JIYU) — Gemini / ChatGPT Skill 与 MCP 接入指南

部署完成 GitHub Pages 后，你可以用以下三种方式把本仓库变成 AI 可直接检索、调用和帮你整理入库的专属知识大脑。

---

## 方式 A：接入 Gemini（Skill / Gem）

1. **在 Gemini 中创建 Gem 或 Skill**：
   - 将本仓库 `ai-skills/gemini/SKILL.md` 的全文复制为 Gem / Skill 指令。
   - 如需让 Gemini 读取你当前的存量知识库，可将 `registries/index.json` 上传为 Gem 的参考知识文件（或结合你的本地 GitHub 同步流程）。
2. **日常整理资料用法**：
   - 直接把零散草稿、出图提示词、口播笔记发给该 Gem/Skill，说：「帮我整理成技域标准资产入库」。
   - Gemini 会自动提取变量、校验 90 字摘要红线，并输出可直接保存为 `domains/.../*.md` 的完整文件。
   - 保存并 `git push`，GitHub Actions 30 秒内自动更新你的展示页与工作台。

---

## 方式 B：接入 ChatGPT（Custom GPT + Actions 实时读取）

GitHub Pages 发布的 `registries/index.json` 和 `registries/items/{id}.json` 天然是**零成本、全球 CDN 加速的只读 REST API**。

1. 打开 ChatGPT -> **Explore GPTs -> Create**。
2. **Instructions**：粘贴 `ai-skills/chatgpt-gpt/instructions.md` 内容。
3. **Actions -> Create new action**：
   - 打开 `ai-skills/chatgpt-gpt/openapi.json`，将 `servers[0].url` 改为你的实际 GitHub Pages 地址（例如 `https://wakazhangjiahuang.github.io/jiyu-kb-workbench`）。
   - 全文粘贴到 Schema 框中，Authentication 选 **None**，点击 Save。
4. **实测验证**：在右侧预览框问它：「检索技域里关于建筑光影的提示词，帮我把主体换成苏州园林博物馆并输出成品」。GPT 会实时请求你的 GitHub Pages JSON 并完成合成。

---

## 方式 C：接入本地 MCP 客户端（Cursor / Claude Desktop / Gemini CLI / OpenClaw）

本仓库内置零依赖的 `mcp-server/server.mjs`（实现标准 JSON-RPC 2.0 `stdio` 传输，无需 `npm install`）。

1. 将 `mcp-server/mcp-config.example.json` 中的路径改为你本地克隆仓库的绝对路径：
   ```json
   {
     "mcpServers": {
       "jiyu-kb": {
         "command": "node",
         "args": ["/你的绝对路径/jiyu-kb-workbench/mcp-server/server.mjs"]
       }
     }
   }
   ```
2. 写入对应客户端的 MCP 配置文件并重启，即可在对话中直接调用：
   - `list_assets` / `search_assets` / `get_asset` / `render_asset` / `get_related_graph`
   - 资源端点 `jiyu://registry/index`
