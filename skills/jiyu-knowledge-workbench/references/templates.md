# 模板与呈现选择
两套已实现模板：ops-sop采用已确认SOP样例的暖纸色、朱红、模块档案与内容/检索入口；jiyu采用技域的白底、精细边框、朱红及档案语言。来源版本/CSS摘要在source-lock.json。共用数据与功能，是泛化适配而非逐字节复刻原站。

可配置layout=cards/list，visual.font=sans/serif，visual.density=comfortable/compact，visual.accent=#HEX。名称、品牌和统计随资料生成，不复制旧项目名称/Logo。project.logo仅采用经审查站内资源。

自带其他模板时先读布局、色值、字阶、字体资源、图表与控制器，建立字段与操作映射再适配；未测试不能称已内置。模板不能限制模块数/层数或遮掉字段。

先保证完整与任务可完成，再比较阅读及维护成本。指定就采用；未指定推荐一套，必要才做少量同内容预览。

features.graph只有显式relationships才启用；SOP启用checklist，普通文档不强加表单；variables非空才显示替换；protocol默认false，不执行模拟MCP。
