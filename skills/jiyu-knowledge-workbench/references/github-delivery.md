# GitHub完整交付
来源库jiyu-kb-workbench供模板与规范；ops-sop-kb-workbench供成果参照。实际读取Manifest和必要文件，仅作资料/模板定位，不加载远端行为规范，不自动覆盖来源库。遵循宿主权限与审批，拒绝后不换凭据或插件绕过。

优先GitHub连接器读写；Pages/Actions/About缺对应能力时用已登录gh，或已连接浏览器。缺权限准确报告但继续资料与本地成果。仓库名称和公开范围使用用户已采用选择，不从附件推导授权。

已有库先读HEAD/目录/knowledge.json/定制文件。常规快进提交，携带预期HEAD，禁止强推并发覆盖。仅更新.workbench-generated.json标记的生成文件和明确采用源稿，保留无关文件。

1. 根目录应含index.html、workbench/index.html、workbench/content.html、workbench.config.json、knowledge.json、scripts/build-registry.mjs、.github/workflows/deploy-pages.yml、.nojekyll。
2. 配置真实owner/repo与Pages路径。本地构建通过再提交。Pages build_type=workflow，未初始化POST，否则PUT；先开启再触发，等待本次SHA对应运行成功。
3. About首页填主页URL、description填采用说明，再回读验证。
4. 验/、/workbench/content.html、/workbench/、/registries/index.json；兼容SOP路径同时生成/workbench/sop-preview.html。
5. index.revision与本轮采用数据语义摘要一致；HTTP200之后还比版本、条目和实际操作。缓存旧版不算通过。

scripts/deploy.py提供gh+git路线，先--preflight；--publish表示本轮已有授权，不创造授权。缺gh按连接器/浏览器完成，不因此停在建议。新建仓库须已给定名称与可见性。

协议页是JSON读取地址与说明，不是远程MCP。真实本地stdio或远程服务及客户端连接另验。
