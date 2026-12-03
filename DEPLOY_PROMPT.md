# 技域 (JIYU) — 一键部署 Prompt（含右侧边栏展示链接配置）

直接将以下整段 Prompt 发送给已关联仓库的 **ChatGPT Codex / Cursor / 本地 Agent**，即可自动完成目录核查、契约校验、GitHub Pages 双链接部署以及仓库右侧「关于（About）」展示链接配置。

```markdown
请接管并完成 GitHub 仓库 `https://github.com/wakazhangjiahuang/jiyu-kb-workbench` 的目录核查、构建校验、GitHub Pages 双链接部署，以及仓库右侧边栏「关于（About）」展示链接配置，严格按以下步骤执行：

1. **检查并修复根目录结构**：
   - 检查仓库根目录是否直接包含 `index.html`、`workbench/index.html`、`workbench.config.json`、`.github/workflows/deploy-pages.yml`、`.nojekyll` 和 `scripts/build-registry.mjs`。
   - 如果发现根目录只有 `.zip` 压缩包，请解压到根目录并删除原 `.zip`；如果多套了一层 `jiyu-kb-workbench/` 子目录，请将内部所有文件（包含 `.github/` 和 `.nojekyll` 隐藏文件）完整展平移动到仓库根目录。

2. **核对仓库路径与品牌配置**：
   - 确认 `workbench.config.json` 中 `brand.repo` 为 `wakazhangjiahuang/jiyu-kb-workbench`，`brand.pagesUrl` 为 `https://wakazhangjiahuang.github.io/jiyu-kb-workbench`。
   - 确认 `ai-skills/chatgpt-gpt/openapi.json` 中 `servers[0].url` 为 `https://wakazhangjiahuang.github.io/jiyu-kb-workbench`。

3. **执行本地契约校验与重新编译**：
   - 运行 `node scripts/build-registry.mjs`，确保输出 0 errors，且 `registries/index.json`、`registries/items/*.json`、`registries/bundle.js` 均正常生成。
   - 如有文件变动，执行 `git add -A && git commit -m "chore: normalize structure and verify registry for pages deployment" && git push origin main`。

4. **开启并触发 GitHub Pages（如环境已登录 `gh` CLI）**：
   - 检查并开启 Pages（Source 设为 GitHub Actions）：
     `gh api -X PUT repos/wakazhangjiahuang/jiyu-kb-workbench/pages -f build_type=workflow`（若尚未初始化 Pages 则用 `-X POST`）。
   - 触发部署工作流：`gh workflow run deploy-pages.yml --ref main`，并轮询等待本次 run 成功完成。

5. **配置 GitHub 仓库右侧边栏「关于（About）」展示链接（必须执行）**：
   - 执行以下命令，将对外独立品牌展示页链接挂载到仓库右侧「关于」边栏，并写入仓库简介：
     `gh repo edit wakazhangjiahuang/jiyu-kb-workbench --homepage "https://wakazhangjiahuang.github.io/jiyu-kb-workbench/" --description "技域 (JIYU) — 双独立链接 GitHub 知识库（对外品牌展示页 + 知识检索与 MCP 工作台）"`
   - 通过 `gh repo view wakazhangjiahuang/jiyu-kb-workbench --json homepageUrl,description` 校验右侧边栏链接已生效。
   - 若当前环境无 `gh` 权限修改仓库详情，请明确提示我到仓库主页点击右侧「关于（About）」旁齿轮（⚙️）→ 勾选「Use your GitHub Pages website」或填入 `https://wakazhangjiahuang.github.io/jiyu-kb-workbench/` → 点击 Save changes。

6. **上线验收输出**：
   - 部署成功后，验证以下 3 个 URL 均返回 HTTP 200 并汇报结果：
     - 独立品牌展示页（右侧边栏主链接）：`https://wakazhangjiahuang.github.io/jiyu-kb-workbench/`
     - 知识检索与 MCP 台：`https://wakazhangjiahuang.github.io/jiyu-kb-workbench/workbench/`
     - 静态知识索引 API：`https://wakazhangjiahuang.github.io/jiyu-kb-workbench/registries/index.json`
   - 同步汇报 GitHub 仓库右侧边栏「关于」链接的配置状态。
```
