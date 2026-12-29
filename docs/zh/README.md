# AKIGF：统一可交换寻访记录标准

[English](../en/README.md)

**AKIGF**（Arknights Interchangeable GachaLog Format Standards）是社区发起的开放标准，供不同应用交换《明日方舟》和《明日方舟：终末地》的寻访与申领记录。

> [!NOTE]
> [AKIGF v1.0 草案](akigf-v1.0.md)正在征求意见。

## 初衷与目的

随着 Vibe Coding 的普及，按自己的喜好开发一款应用变得越来越容易。《明日方舟》和《明日方舟：终末地》的玩家也可以自行设计统计面板，决定如何呈现自己的寻访与申领记录。

各个项目采用的数据格式不尽相同，玩家在更换应用时往往无法直接导入已有记录。为方便玩家迁移记录，开发者需要投入额外的时间和精力，逐一适配其他项目的格式。

为此，我们参考 [UIGF](https://uigf.org/zh/standards/uigf.html) 制定了 AKIGF。开发者可以依据同一份标准实现记录的导入与导出，将更多精力留给各自的设计。博士和管理员也能以更低的成本在自己喜欢的应用之间自由切换。

## 支持的游戏

| 游戏 | 收录内容 |
|---|---|
| [明日方舟](akigf-v1.0.md#3-明日方舟-arknights) | 干员寻访（含旧数据） |
| [明日方舟：终末地](akigf-v1.0.md#4-终末地-endfield) | 干员寻访、武库申领及相关赠礼 |

应用可支持其中一款或两款游戏。

> [!IMPORTANT]
> 采用 AKIGF 的应用须为每款声明支持的游戏同时提供档案的**导入和导出**功能。
>
> 应用内须注明支持 AKIGF，并提供指向 [akigf.org](https://akigf.org/) 的链接。

## 格式一览

AKIGF 档案采用 JSON 格式。`info` 记录导出信息，`arknights` 与 `endfield` 分别存放两款游戏的账号列表。各账号的记录保存在 `list` 中。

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
    {
      "uid": "12345678",
      "list": [
        {
          "gachaTs": "1770697079082",
          "pos": 5,
          "poolId": "NORM_EXAMPLE_01",
          "charId": "char_103_angel",
          "rarity": 5
        }
      ]
    }
  ],
  "endfield": [
    {
      "serverId": "1",
      "roleId": "1234567890",
      "list": [
        {
          "record_type": "char",
          "seqId": "1025",
          "kind": "draw",
          "rarity": 6,
          "gachaTs": "1792037743436",
          "poolId": "special_1_6_1",
          "charId": "chr_0036_jsspsi",
          "charName": "祀"
        },
        {
          "record_type": "weapon",
          "seqId": "60",
          "kind": "draw",
          "rarity": 6,
          "gachaTs": "1792037982199",
          "poolId": "weaponbox_1_6_1",
          "weaponId": "wpn_claym_0018",
          "weaponName": "玉中身"
        }
      ]
    }
  ]
}
```

明日方舟的旧数据单独保存在 [`legacy_list`](akigf-v1.0.md#33-旧数据-arknightslegacyevent) 中。[签名版](akigf-v1.0.md#23-签名-signature)在档案顶层增加 `signature` 字段。

[字段说明](akigf-v1.0.md#2-文件结构) · [完整示例](../../examples/akigf-v1.0-example.json) · [JSON Schema](../../schema/akigf-v1.0.schema.json)

## 推荐实践

### 导入前核对账号

可按游戏列出账号、记录条数和时间范围，便于用户核对。终末地的同一账号可关联多个角色，建议同时显示服务器和游戏内 UID（`roleId`）。

### 合并时识别重复记录

在同一账号内，可按以下主键识别重复记录。

| 记录 | 主键 |
|---|---|
| [明日方舟 · 寻访记录](akigf-v1.0.md#32-寻访记录-arknightsevent) | `gachaTs`、`pos` |
| [明日方舟 · 旧数据](akigf-v1.0.md#33-旧数据-arknightslegacyevent) | `ts` |
| [终末地 · 序列号已知](akigf-v1.0.md#45-序列号与记录顺序) | `record_type`、`seqId` |

终末地的抽取记录缺少序列号时，若已知记录类型、批次末号和该次抽取在原批次中的位置，可据此[还原序列号](akigf-v1.0.md#45-序列号与记录顺序)，并将 `seq_id_source` 填为 `batch_end`。无法还原序列号或记录类型未知时，`seqId` 填 `unknown`，省略 `seq_id_source`。

合并档案时，若 `seqId` 为 `unknown`，又无法确认记录是否重复，建议按原有顺序逐条保留。例如，一次十连中可能多次获得同一名干员，仅凭时间、卡池和干员相同，无法判定两条记录是否重复。

### 核对明日方舟的新旧数据

同一次寻访可能同时见于 `list` 和 `legacy_list`，两处记录的时间可能相差一两秒。可将同一账号的 `list` 中 `gachaTs` 相同的记录合为一次寻访，再与旧数据比较。`pos` 为 `0` 的记录对应 `chars` 的第一项，其余依次对应。以下各项均相符时，可视为同一次寻访，保留 `list` 中的记录。

- `gachaTs` 舍去毫秒后，与 `ts` 相差不超过 2 秒。
- 干员数量相同，每一抽的干员和星级均相同。
- 两处的卡池名称均已知时，名称相同。

匹配时，每次寻访与旧数据一一对应，优先选取时间最接近的一组。仅凭时间相近不能判定重复。时间相近而其他条件不符，或十连不完整时，建议保留两处记录，由用户确认。

### 信息缺失的影响

缺少选填信息，或按[第 3.3 节](akigf-v1.0.md#33-旧数据-arknightslegacyevent)、[第 4.2 节](akigf-v1.0.md#42-公共字段-endfieldevent)填写 `unknown`，不影响档案的有效性，但可能影响记录的识别和统计。

| 情况 | 影响 |
|---|---|
| `seqId` 为 `unknown` | 时间相同的同类记录以数组中的位置确定先后 |
| `record_type` 为 `unknown` | 无法判断该记录属于干员寻访还是武库申领 |
| `kind` 为 `unknown` 或尚未识别的类型 | 无法确定该记录是否计入抽取次数 |
| 终末地干员寻访记录缺少 `isFree` | 无法识别不计入保底的免费寻访，保底计数可能偏高 |
| 明日方舟缺少 `category`，或终末地干员寻访缺少 `pool_type` | 无法确定哪些卡池共用保底计数 |
| 明日方舟旧数据的 `pool` 为 `unknown` 或省略 | 无法确定所属卡池，保底计数可能有误 |
| 缺少 `isNew` | 无法确定是否首次获得，首次获得的次数可能偏低 |

### 导出前确认范围

导出部分记录时，可列出所选游戏、账号和记录条数，便于用户确认[导出范围](akigf-v1.0.md#21-顶层字段-akigf)。

## 参与讨论

欢迎[参与 AKIGF](CONTRIBUTING.md)，提出修订建议或补充官方接口的响应样本。

## 声明

AKIGF 与上海鹰角网络科技有限公司及 GRYPHLINE 无关联。《明日方舟》《明日方舟：终末地》等名称及相关游戏数据的权利归各自权利人所有。

## 许可

- 标准文档与本说明采用 [CC BY 4.0](../../LICENSE-DOCS)。
- JSON Schema、示例与代码采用 [MIT](../../LICENSE)。
