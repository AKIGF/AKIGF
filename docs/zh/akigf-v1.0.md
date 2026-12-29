# 统一可交换寻访记录标准 v1.0（草案）

[English](../en/akigf-v1.0.md)

> Arknights Interchangeable GachaLog Format Standards（AKIGF）v1.0 — Draft

| 项目 | 内容 |
|---|---|
| 状态 | 草案，公开征求意见 |
| 格式版本 | [`v1.0`](#22-导出信息-info) |
| 档案类型 | [普通版 AKIGF v1.0 与签名版 AKIGF v1.0 Signed](#12-档案类型) |
| 使用要求 | [导入、导出与应用内声明](#13-支持声明) |
| 结构定义 | [JSON Schema](../../schema/akigf-v1.0.schema.json)（Draft 2020-12） |
| 示例 | [完整示例](../../examples/akigf-v1.0-example.json)、[扩展示例](../../examples/akigf-v1.0-extension.json)、[签名示例](../../examples/akigf-v1.0-signed-example.json) |
| 许可 | 标准文档采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)，JSON Schema 与示例采用 [MIT](https://opensource.org/license/mit) |

> [!IMPORTANT]
> AKIGF 是社区发起的开放标准，与上海鹰角网络科技有限公司及 GRYPHLINE 无关联。《明日方舟》《明日方舟：终末地》等名称及相关游戏数据的权利归各自权利人所有。

## 1 概述

### 1.1 适用范围

AKIGF 采用统一的 JSON 格式，供应用之间交换《明日方舟》和《明日方舟：终末地》（以下简称「终末地」）提供的寻访与申领记录。一份档案可同时收录两款游戏的记录，每款游戏可包含多个账号。

档案结构由 [JSON Schema](../../schema/akigf-v1.0.schema.json) 定义。字段含义、记录顺序和导出范围以本文为准。记录的获取、合并、存储、统计和展示方式由应用自行决定。

「须」和「必填」表示要求。「应当」和「不应」表示一般情况下的推荐做法。「建议」和「不推荐」供参考。

### 1.2 档案类型

| 类型 | 格式名称 | 说明 |
|---|---|---|
| 普通版 | **AKIGF v1.0** | 不含 `signature`，适用于一般的导入和导出 |
| 签名版 | **AKIGF v1.0 Signed** | 含 `signature`，由可信在线服务签发 |

### 1.3 支持声明

> [!IMPORTANT]
> 采用 AKIGF 的应用须为每款声明支持的游戏同时提供档案的**导入和导出**功能。
>
> 应用内须注明支持 AKIGF，并提供指向 [akigf.org](https://akigf.org/) 的链接。

签名验证为可选功能。签名版档案仅由可信在线服务签发，见[第 6.1 节](#61-适用范围)。

## 2 文件结构

档案采用 UTF-8 编码的 JSON 格式，不带 BOM。同一对象内的键名须唯一，字段顺序不限。

### 2.1 顶层字段 `Akigf`

各游戏的账号列表相互独立，账号的排列顺序不限。其他游戏的记录见[第 5.1 节](#51-游戏新增内容)。

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `info` | [`Info`](#22-导出信息-info) | ✓ | 导出信息 |
| `signature` | [`Signature`](#23-签名-signature) | | 档案签名，仅签名版包含此字段 |
| `arknights` | [`ArknightsAccount[]`](#31-账号-arknightsaccount) | | 明日方舟账号列表。省略该字段与填写空数组等价 |
| `endfield` | [`EndfieldAccount[]`](#41-账号-endfieldaccount) | | 终末地账号列表。省略该字段与填写空数组等价 |

可按游戏、账号或记录选择导出范围。建议以一次完整的寻访或申领为最小导出单位。来源中的十连不完整时，已有的记录仍可导出。

再次导出时，除另有规定外，建议保留所选记录及其所属账号的原有字段、类型和取值，包括未识别的内容。

### 2.2 导出信息 `Info`

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `format` | `string` | ✓ | 格式名称，固定为 `AKIGF` |
| `version` | `string` | ✓ | 格式版本号，采用 `v{主版本}.{次版本}` 格式，如 `v1.0` |
| `export_app` | `string` | ✓ | 导出档案的应用名称 |
| `export_app_version` | `string` | ✓ | 导出档案的应用版本号 |
| `export_timestamp` | `int` | ✓ | 导出时间，以毫秒为单位的 Unix 时间戳 |

同一主版本下的各次版本须保持向后兼容。

```json
{
  "info": {
    "format": "AKIGF",
    "version": "v1.0",
    "export_app": "SomeApp",
    "export_app_version": "1.0.0",
    "export_timestamp": 1796436000000
  },
  "arknights": [
    { "uid": "12345678", "list": [] }
  ],
  "endfield": [
    { "serverId": "1", "roleId": "1234567890", "uid": "987654321", "lang": "zh-cn", "list": [] }
  ]
}
```

### 2.3 签名 `Signature`

签名版档案的 `signature` 包含以下四个必填字段。采用 [`AKIGF-RSA-PSS-v1`](#62-签名步骤) 时，`signature` 仅含这四个字段。其他签名方案可另行规定附加字段。

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `profile` | `string` | ✓ | 签名方案及版本，本版采用 `AKIGF-RSA-PSS-v1` |
| `provider` | `string` | ✓ | 由 AKIGF 分配的提供方 ID |
| `kid` | `string` | ✓ | 公钥指纹，用于查询公钥 |
| `value` | `string` | ✓ | 签名值 |

下例节选自[签名版档案](../../examples/akigf-v1.0-signed-example.json)，仅列出 `signature` 对象。验证签名时，请使用完整档案及其[配套公钥](../../examples/keys/akigf-example.json)。

```json
{
  "profile": "AKIGF-RSA-PSS-v1",
  "provider": "akigf-example",
  "kid": "RgJhYStSWCRNuw2nTOzwXPXclLPXS_9YLHq1u7cQ0iw",
  "value": "h7QbzVGMGDN_2Ya8RuJPQDbFM9_9kIZh1mz7CX87qY4WLlbUucHqs_XQ7xhsjarSd3P18ZO1imRH94WwjRs5JtEgiKU0e8uUKB_h4K1TZKp_HK1WXJtl-4YzUkSgOp4UZXD2W8_uZkiVN2dNeD7pQFMKhmkKf_L-HHljqa-Sco7CGCe-wHRP_IrqdMfpAzcZLwLlHem54AwsGNF5VGWs3rbsh3eTt3PZMCFdu5nC-lqpM37olIqcsNgIKUqVt8wEu-AWUCrvH2AmA4E3IwleTGq0Sgi2CMYCZ7-58PxGQ-Tw8M_34m7p7n1YQo2lH7_dslL89E2uJORPO3QOkr_HDs8j1NQGx5s3bqLVB2yoMbpOVIcuzQisDpEadvCy1vRzdoBfBwOP6d7NRWcrsSGaitoFkXFYF8-3DIchKoHpmsY4pDfbPdVAb_nDW4G86-MkDQukFuZXYfGSGVFzu52IJsb-qwP2kLBK-Id2jOyiy3qpLiKwl9kWhjF1Gb0M2dIX"
}
```

## 3 明日方舟 `arknights`

### 3.1 账号 `ArknightsAccount`

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `uid` | `string` | ✓ | 游戏内显示的 UID |
| `channelMasterId` | `int` | | 渠道编号（1 为官服，2 为 B 服） |
| `list` | [`ArknightsEvent[]`](#32-寻访记录-arknightsevent) | ✓ | 寻访记录，按时间从新到旧排列 |
| `legacy_list` | [`ArknightsLegacyEvent[]`](#33-旧数据-arknightslegacyevent) | | 旧数据，按时间从新到旧排列。省略该字段与填写空数组等价 |

明日方舟账号的主键为 `uid`，在同一份档案中须唯一。

### 3.2 寻访记录 `ArknightsEvent`

`list` 中，单抽对应一条记录，十连对应十条记录。

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `gachaTs` | `string` | ✓ | 寻访时间，13 位 Unix 毫秒时间戳。同一次十连的时间戳相同 |
| `pos` | `int` | ✓ | 本次寻访中的抽取位置，从 0 开始。单抽为 0，十连为 0–9 |
| `category` | `string` | | 卡池分类，如 `normal`、`classic` |
| `poolId` | `string` | ✓ | 卡池 ID |
| `poolName` | `string` | | 卡池名称 |
| `charId` | `string` | ✓ | 干员 ID |
| `charName` | `string` | | 干员名称 |
| `rarity` | `int` | ✓ | 稀有度，从 0 开始。0 表示 1★，5 表示 6★ |
| `isNew` | `bool` | | 是否首次获得。省略表示未知，与 `false` 含义不同 |

- `list` 中记录的主键为 `(gachaTs, pos)`，在同一账号内须唯一。
- 各卡池的记录统一按 `gachaTs` 降序排列。时间相同时，按 `pos` 降序排列。

下例中，博士在十连的第六次抽取时获得 6★ 干员能天使。`pos` 和 `rarity` 均为 `5`。

```json
{
  "gachaTs": "1770697079082",
  "pos": 5,
  "category": "normal",
  "poolId": "NORM_EXAMPLE_01",
  "poolName": "常驻标准寻访",
  "charId": "char_103_angel",
  "charName": "能天使",
  "rarity": 5,
  "isNew": true
}
```

### 3.3 旧数据 `ArknightsLegacyEvent`

`legacy_list` 中，单抽和十连均对应一条记录。

旧数据不含干员 ID、卡池 ID 和抽取位置，寻访时间仅精确到秒。不推荐通过名称匹配、时间戳补零等方式将旧数据写入 `list`。

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `ts` | `int` | ✓ | 寻访时间，以秒为单位的 Unix 时间戳 |
| `pool` | `string` | | 卡池名称。填 `unknown` 或省略均表示未知 |
| `chars` | `ArknightsLegacyChar[]` | ✓ | 本次寻访获得的干员列表，从第 1 抽起依次排列，至少包含一名干员 |

`chars` 数组中的每个元素（`ArknightsLegacyChar`）对应一名干员。

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `name` | `string` | ✓ | 干员名称 |
| `rarity` | `int` | ✓ | 稀有度，从 0 开始。0 表示 1★，5 表示 6★ |
| `isNew` | `bool` | | 是否首次获得。省略表示未知，与 `false` 含义不同 |

- `legacy_list` 中记录的主键为 `ts`，在同一账号内须唯一。
- 记录按 `ts` 降序排列。
- 同一次寻访已完整记入 `list` 时，不再列入 `legacy_list`。

```json
{
  "ts": 1718000000,
  "pool": "常驻标准寻访",
  "chars": [ { "name": "红豆", "rarity": 3, "isNew": true } ]
}
```

## 4 终末地 `endfield`

### 4.1 账号 `EndfieldAccount`

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `serverId` | `string` | ✓ | 服务器 ID（`1` 为国服，`2` 和 `3` 为国际服） |
| `roleId` | `string` | ✓ | 游戏内显示的 UID |
| `uid` | `string` | | 账号绑定信息中的 `uid`，可关联多个角色 |
| `channelMasterId` | `int` | | 渠道编号（1 为官服，2 为 B 服，6 为国际服） |
| `lang` | `string` | | 记录中各项名称所用的语言，如 `zh-cn`。省略表示未知 |
| `list` | [`EndfieldEvent[]`](#42-公共字段-endfieldevent) | ✓ | 寻访与申领记录。同类记录按时间从新到旧排列。已知的序列号按数值严格递减 |

终末地账号的主键为 `(serverId, roleId)`，在同一份档案中须唯一。

- `serverId` 标识服务器。游戏内显示的 UID 对应 `roleId`。
- 账号绑定信息中的同一 `uid` 可关联多个角色。再次导出时，须保留已有的 `uid`。

### 4.2 公共字段 `EndfieldEvent`

在终末地的记录中，`unknown` 仅用于 `record_type`、`seqId` 和 `kind`。未识别的取值建议原样保留。

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `record_type` | `string` | ✓ | 记录类型，如 `char`、`weapon`。类型未知时填 `unknown` |
| `seqId` | `string` | ✓ | 官方序列号。序列号无法确定或 `record_type` 为 `unknown` 时，填 `unknown`，并省略 `seq_id_source` |
| `seq_id_source` | `string` | | 序列号来源。直接使用官方序列号时省略，由批次末号还原时填 `batch_end`。批次末号按实际抽取顺序确定 |
| `kind` | `string` | ✓ | 条目类型，如 `draw`（抽取）、`gift_intel_book`（赠礼）。未注明时填 `unknown` |
| `nameText` | `string` | | 条目的显示名称，部分赠礼仅在此字段中注明具体内容 |
| `rarity` | `int` | | 星级，须为正整数，如 6 表示 6★。干员寻访和武库申领的抽取记录（`kind` 为 `draw`）必填 |
| `isNew` | `bool` | | 是否首次获得。省略表示未知，与 `false` 含义不同 |
| `gachaTs` | `string` | ✓ | 寻访或申领时间，13 位 Unix 毫秒时间戳。时间仅精确到秒时，末三位填 `000`。同一次十连的时间戳相同 |
| `poolId` | `string` | ✓ | 卡池 ID |
| `poolName` | `string` | | 卡池名称 |
| `poolVersion` | `int \| null` | | 卡池复刻期次。原值为 `null` 时须保留 |

`record_type` 为 `char` 时表示[干员寻访](#43-干员寻访-endfieldcharevent)，为 `weapon` 时表示[武库申领](#44-武库申领-endfieldweaponevent)。游戏新增记录类型时，填写相应的记录类型代号。

对于新增类型或类型未知的记录（`EndfieldOtherEvent`），必填字段以上表为准。即使 `kind` 为 `draw`，星级、物品 ID 和名称仍为选填项。

### 4.3 干员寻访 `EndfieldCharEvent`

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `record_type` | `string` | ✓ | 固定为 `char` |
| `pool_type` | `string` | | 干员卡池类型，如 `E_CharacterGachaPoolType_Special` |
| `charId` | `string` | | 干员 ID。抽取记录至少包含 `charId` 和 `charName` 中的一项 |
| `charName` | `string` | | 干员名称 |
| `isFree` | `bool` | | 是否为免费寻访。省略表示未知，与 `false` 含义不同 |

```json
{
  "record_type": "char",
  "seqId": "1025",
  "kind": "draw",
  "nameText": "祀",
  "rarity": 6,
  "isNew": true,
  "gachaTs": "1792037743436",
  "poolId": "special_1_6_1",
  "poolName": "万物更新",
  "poolVersion": null,
  "pool_type": "E_CharacterGachaPoolType_Special",
  "charId": "chr_0036_jsspsi",
  "charName": "祀",
  "isFree": false
}
```

### 4.4 武库申领 `EndfieldWeaponEvent`

| 字段 | 类型 | 必填 | 含义 |
|---|---|---|---|
| `record_type` | `string` | ✓ | 固定为 `weapon` |
| `poolType` | `string` | | 武器卡池类型，如 `normal`、`rerun` |
| `weaponId` | `string` | | 武器 ID。抽取记录至少包含 `weaponId` 和 `weaponName` 中的一项 |
| `weaponName` | `string` | | 武器名称 |
| `weaponType` | `string` | | 武器类型，如 `E_WeaponType_Claymores` |
| `giftRewardLabel` | `string` | | 赠礼名称 |

武库申领的 `poolType` 与干员寻访的 `pool_type` 取值不同。

```json
{
  "record_type": "weapon",
  "seqId": "60",
  "kind": "draw",
  "nameText": "玉中身",
  "rarity": 6,
  "isNew": true,
  "gachaTs": "1792037982199",
  "poolId": "weaponbox_1_6_1",
  "poolName": "篆玉申领",
  "poolVersion": null,
  "poolType": "normal",
  "weaponId": "wpn_claym_0018",
  "weaponName": "玉中身",
  "weaponType": "E_WeaponType_Claymores"
}
```

### 4.5 序列号与记录顺序

#### 序列号

记录类型和官方序列号均已知时，`seqId` 为不带前导零的十进制数字字符串，如 `"1025"`。应用自行分配的编号不能代替官方序列号。

同一账号内，所有干员卡池共用一组序列号，所有武器卡池共用另一组。序列号已知时，`(record_type, seqId)` 为记录的主键，在该账号内唯一。

**批次末号**按实际抽取顺序确定，取原批次最后一次抽取的官方序列号。一次十连的十条抽取记录连续编号。每条赠礼另占一个序列号，不计入抽取次序。

例如，某次十连的序列号为 `"101"` 至 `"110"`，随后获赠的寻访情报书占用序列号 `"111"`。即使记录倒序排列，批次末号仍为 `"110"`。仅导出第 6 抽时，填写方式见下表。

| 已知信息 | `seqId` | `seq_id_source` |
|---|---|---|
| 记录类型已知，直接取得第 6 抽的官方序列号 | `"106"` | 省略 |
| 记录类型已知，由批次末号和抽取位置还原序列号（`110 − (10 − 6) = 106`） | `"106"` | `batch_end` |
| 序列号无法确定，或 `record_type` 为 `unknown` | `unknown` | 省略 |

#### 记录顺序

同一账号内，`record_type` 相同的记录按 `gachaTs` 从新到旧排列。不同类型的记录可以交错排列。

同类记录中，已知的序列号按数值严格递减，时间戳相同时也不例外。序列号可以不连续。`seqId` 为 `unknown` 的记录不参与序列号比较。时间戳相同且无法确定先后时，建议保留原有顺序。

再次导出时，应当保留[导出范围](#21-顶层字段-akigf)内同类记录的相对顺序。序列号未知的记录即使内容相同，也应当逐条保留。

例如，三条干员寻访记录的时间相同，`seqId` 依次为 `"1000"`、`"unknown"`、`"999"`。仅导出后两条时，`"unknown"` 仍排在 `"999"` 之前。

### 4.6 抽取与赠礼

| `kind` | 是否计入抽取次数 |
|---|---|
| `draw` | 计入 |
| 已知的赠礼类型：`gift_intel_book`、`gift_operator_token`、`gift_weapon_box`、`gift_weapon`、`gift` | 不计入 |
| `unknown` 或尚未识别的类型 | 无法确定 |

`kind` 以记录中注明的条目类型为准，不能根据星级等其他字段推断或改写。导出范围内的赠礼和无法确定是否为抽取的记录均须保留。

须保留记录中已有的干员 ID 或武器 ID。`nameText` 不能代替干员或武器的 ID 或名称。

赠礼的 `rarity` 按原记录填写。未注明星级时省略该字段。`0` 不是有效的星级。

## 5 扩展

### 5.1 游戏新增内容

游戏新增的卡池、字段和取值可直接写入档案。

| 新增内容 | 填写方式 | 示例 |
|---|---|---|
| 卡池或卡池类型 | 使用游戏中的卡池 ID 和类型代号 | `"pool_type": "E_CharacterGachaPoolType_NewType"` |
| 条目类型、武器类型等 | 按游戏中的原值填写 | `"kind": "gift_new"` |
| 新增字段 | 写入原对象，字段名、类型和取值不变，包括空字符串和 `null` | `"newOfficialField": null` |
| 终末地记录类型 | 按[第 4.2 节](#42-公共字段-endfieldevent)的规定填写 `record_type` | `"record_type": "newtype"` |
| 尚未纳入标准的游戏 | 以 `appCode` 作为顶层键。建议使用账号数组，各账号的 `list` 按时间从新到旧排列。本版不限定该键下的数据结构 | `"newgame": [{ "uid": "12345678", "list": [] }]` |

### 5.2 自定义内容

应用可在档案顶层、`info`、账号和记录中添加自定义字段。[`signature`](#23-签名-signature) 仅包含签名方案规定的字段。

```json
{
  "gachaTs": "1770697079082",
  "pos": 5,
  "poolId": "NORM_EXAMPLE_01",
  "charId": "char_103_angel",
  "rarity": 5,
  "someapp_note": "首次获得 6★ 干员"
}
```

- 自定义字段名须与游戏或本标准已定义的字段名不同。建议以应用名为前缀，如 `someapp_note`，以减少命名冲突。
- 游戏或本标准已定义的字段写入档案时，须保留在原对象中。自定义字段不能代替原字段。
- 再次导出时，如保留其他应用的自定义字段，其内容须与原档案一致。
- 为避免精度损失，建议用字符串表示绝对值大于 2⁵³ − 1 的整数和高精度小数。

## 6 签名

签名用于确认档案的签发方，以及档案内容在签发后是否发生变化。签名不加密档案内容，也不能单独证明记录的真实性。

### 6.1 适用范围

- 本地应用之间可以直接交换普通版档案。未签名不影响档案的有效性。
- 签名版档案仅由可信在线服务在服务端签发。验签所用的公钥及其状态以 [AKIGF 公钥目录](../../website/zh/keys.md)为准。
- 签名验证为可选功能。在线服务如需核验档案来源，可仅接受通过签名验证的档案。

`signature.profile` 标识签名方案及其版本，与档案格式版本 `info.version` 相互独立。

### 6.2 签名步骤

签发方使用 2048、3072 或 4096 位的 RSA 密钥。更换密钥后，新签发的档案沿用原有的 `provider`，并以新公钥的指纹作为 `kid`。

**除 `signature.value` 外，档案中的所有字段均参与签名**，包括扩展字段。

1. 在 `signature` 中填写以下三个字段，暂不写入 `value`。
   - `profile` 固定为 `AKIGF-RSA-PSS-v1`。
   - `provider` 为 AKIGF 分配的提供方 ID。长度为 1 至 64 个字符，仅限小写英文字母、数字和连字符，首尾须为字母或数字。
   - `kid` 为公钥指纹。对公钥的 `SubjectPublicKeyInfo` 结构进行 DER 编码，计算编码结果的 SHA-256 摘要，再以不带填充的 Base64url 编码表示该摘要，所得字符串共 43 个字符。
2. 按 [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785)（JCS）对整份档案进行规范化，将结果编码为 UTF-8 字节序列。
3. 依次拼接前缀 `AKIGF-RSA-PSS-v1`、一个换行符（`0x0A`）和第 2 步生成的字节序列，得到待签名内容。
4. 使用私钥对上述内容签名。签名算法为 PS256（RSA-PSS），摘要算法为 SHA-256，掩码生成函数为 MGF1-SHA-256，盐长度为 32 字节。
5. 将签名值编码为不带填充的 Base64url 字符串，写入 `signature.value`。使用 2048、3072 或 4096 位密钥时，字符串长度分别为 342、512 和 683 个字符。

以两款游戏的账号列表均为空的档案为例，待签名内容如下。

```text
AKIGF-RSA-PSS-v1
{"arknights":[],"endfield":[],"info":{"export_app":"SomeApp","export_app_version":"1.0.0","export_timestamp":1796436000000,"format":"AKIGF","version":"v1.0"},"signature":{"kid":"RgJhYStSWCRNuw2nTOzwXPXclLPXS_9YLHq1u7cQ0iw","profile":"AKIGF-RSA-PSS-v1","provider":"akigf-example"}}
```

调整缩进或对象中字段的排列顺序不影响规范化结果。增删字段、修改字段值或调整数组元素的顺序，都会改变待签名内容。

### 6.3 验证步骤

1. 检查档案格式，确认应用支持 `signature.profile` 指定的签名方案。
2. 从原始档案中移除 `signature.value`，按[第 6.2 节](#62-签名步骤)的第 2、3 步还原待签名内容。
3. 通过 `GET https://akigf.org/v1/providers/{signature.provider}/keys/{signature.kid}.json` 查询公钥。验签时须以 AKIGF 公钥目录中最新的公钥状态为准，不应缓存查询结果。
4. 核对返回的 `provider` 和 `kid` 是否与档案一致。`alg` 须为 `PS256`，`status` 须为 `active`。`public_key` 为公钥的 DER 编码（`SubjectPublicKeyInfo`），以不带填充的 Base64url 字符串表示。按[第 6.2 节](#62-签名步骤)第 1 步重新计算公钥指纹，结果须与 `kid` 一致。
5. 使用该公钥和第 2 步还原的内容，在本地验证 `signature.value`。查询公钥只需提供方 ID 和公钥指纹，无须上传档案。

以上各项均符合要求时，签名验证通过。

### 6.4 档案变更与重新签发

修改、合并或重新导出档案后，须移除整个 `signature` 字段，或由可信在线服务重新签发。
