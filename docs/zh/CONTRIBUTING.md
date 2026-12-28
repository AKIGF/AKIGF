# 参与 AKIGF

[English](../en/CONTRIBUTING.md)

AKIGF v1.0 草案正在征求意见。欢迎提出修订建议、补充官方接口的响应样本，或申请在官网展示支持 AKIGF 的应用。

## 反馈意见

对标准条文有疑问，请使用[「标准意见」Issue 模板](https://github.com/AKIGF/AKIGF/issues/new?template=feedback.yml)并注明章节号。其他议题可在 [Discussions](https://github.com/AKIGF/.github/discussions) 中讨论。修正文字或示例时，可直接提交 Pull Request。

## 修改标准

### 说明问题

请注明涉及的游戏、章节和字段，说明相关条文可能产生的歧义。必要时可附一段 JSON 示例。

### 提出修订建议

请对照[标准正文](akigf-v1.0.md)和 [JSON Schema](../../schema/akigf-v1.0.schema.json)，说明修订前后的差异及其对现有档案的影响。

### 版本维护

每个[格式版本](akigf-v1.0.md#22-导出信息-info)均有独立的 JSON Schema，正式发布后不再修改。

| 变更 | 格式版本号 |
|---|---|
| 向后兼容的修订，如增加选填字段或将新游戏纳入标准 | 递增次版本号 |
| 不兼容的修订，如增加必填字段或更改已有字段的名称、类型或含义 | 递增主版本号 |
| 按[第 5.1 节](akigf-v1.0.md#51-游戏新增内容)收录新增卡池、字段、取值或尚未纳入标准的游戏记录 | 不变 |
| 添加、移除[签名](akigf-v1.0.md#6-签名)或更换签名方案 | 不变 |

将游戏新增字段纳入标准时，若无法兼容已有的类型或取值，须递增主版本号。

## 提交样本

如果官方接口返回了[附录 A](appendix-a.md)尚未列出的字段或取值，可使用[「提交样本」Issue 模板](https://github.com/AKIGF/AKIGF/issues/new?template=sample.yml)补充。

## 申请收录应用

请通过 Pull Request 提交应用名称、链接、简介及支持的游戏和格式版本。如有应用图标，可一并提交。应用列表的[中文](../../website/zh/apps.md)和[英文](../../website/en/apps.md)页面共用 [`website/app-list.json`](https://github.com/AKIGF/AKIGF/blob/main/website/app-list.json) 中的资料。

收录前，维护者会核对中英文资料，逐一确认所列游戏的档案均可导入和导出，并检查应用内的[支持声明](akigf-v1.0.md#13-支持声明)和官网链接。

收录应用无须申请签发资格。应用与签发服务的关联经[审核](signing.md#审核与公示)确认后，应用列表会为该服务当前可签发的格式版本自动标注 `Signed`。

## 登记公钥

在线服务申请签发资格、变更登记信息或撤销公钥，请参阅[签发资格的审核与管理（暂行）](signing.md)。签名验证为可选功能。

## 许可

提交的文档采用 [CC BY 4.0](../../LICENSE-DOCS)，JSON Schema、示例和代码采用 [MIT](../../LICENSE)。
