# 数据和命令
Python3标准库生成，Node18+作CI入口；网站不依赖CDN或在线字体。

python scripts/workbench.py validate /absolute/knowledge.json
python scripts/workbench.py build /absolute/knowledge.json --output /absolute/site
python scripts/workbench.py manifest /absolute/site/knowledge.json
python scripts/workbench.py check-live /absolute/site/knowledge.json
python scripts/deploy.py /absolute/site --preflight
python scripts/deploy.py /absolute/site --publish

输出到目标项目，不写入Skill目录。程序拒绝覆盖未标记同名定制文件；不要通过删标记跳过检查。

输入见assets/minimal-knowledge.json：
- schemaVersion=1；project必需name/description/repo，template=ops-sop|jiyu，layout=cards|list；可选visual.font/density/accent、logo、pagesUrl。
- sources每项id/title/publish=true，可选公开https locator；不放私密路径。
- modules每项稳定id/title/summary、category/tags、body(Markdown)、sourceRefs、records；可选variables为变量名到默认值的对象。
- records每项稳定id/title，path是原二/三级等真实层级数组，standard/pitfall/basis/priority/redline/sourceRefs按原件保留。不编依据。
- sourceUnits重要单元id/sourceId/disposition/targets；included/merged须目标，excluded/pending须reason。目标引用module或record ID。
- relationships的from/to引用module，kind=sequence|dependency|related及label。只提供有依据关系。
- expected可选moduleCount/recordCount，来自实际来源。
- changes用于同ID修订或删除：id/action=update|remove/previousHash(旧模块SHA256)/reason。manifest命令输出摘要；新增不需要覆盖决定。

build保留未涉及模块/来源，明确remove才删，所有页面及索引共用revision。

import_ops.py读取标准样例HTML的RAW_DATA，保留可变层级及逐条标准/雷区/依据/优先级；数量不写死，不认证平台规则。其他附件用宿主文档表格工具读取后完成语义重构，不假称该适配器可理解一切文件。

可选 modules.media：[{src:公开https或站内assets路径,alt,caption}]；可选 project.downloads：[{title,path:安全assets路径}]。本地媒体、logo与下载附件先由宿主复制到输出目录的assets中，生成器检查其存在并保留，不自动上传未获准原件。
