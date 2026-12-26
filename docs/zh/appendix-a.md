# 附录 A 官方接口与已知取值（参考）

[English](../en/appendix-a.md)

本附录列出《明日方舟》与《明日方舟：终末地》的寻访、申领及账号查询接口。请求示例中的 `{token}` 表示查询凭据。响应示例为节选，账号和角色信息均为虚构。

| 游戏 | 记录查询 | 相关接口与字段 |
|---|---|---|
| 明日方舟 | [干员寻访](#a12-寻访记录)、[旧接口（已停用）](#a2-明日方舟寻访记录旧接口) | [卡池分类](#a11-卡池分类)、[分类代号](#a3-明日方舟卡池分类-category)、[角色资料](#a13-角色资料) |
| 终末地 | [干员寻访](#a43-干员寻访记录) | [卡池类型](#a4-终末地干员卡池-pool_type)、[寻访页签](#a41-寻访页签)、[特殊卡池](#a42-特殊卡池)、[重构寻访统计](#a44-重构寻访统计) |
| 终末地 | [武库申领](#a52-武库申领记录) | [卡池类型](#a5-终末地武器卡池-pooltype)、[卡池列表](#a51-武器卡池列表)、[重构申领统计](#a53-重构申领统计)、[武器类型](#a6-终末地武器类型-weapontype) |

终末地的[条目类型](#a7-终末地条目类型-kind)、[服务器与接口地址](#a8-终末地服务器-serverid)及[卡池配置](#a9-终末地卡池配置)见 A.7 至 A.9。两款游戏的 UID 与角色信息见[账号绑定与角色](#a10-账号绑定与角色)。

## A.1 明日方舟寻访记录

[明日方舟个人中心](https://ak.hypergryph.com/user/headhunting)可查询近 90 天的寻访记录。最新记录可能延迟 30 分钟显示。

本节接口的地址前缀为 `https://ak.hypergryph.com`。下列请求省略了请求头 `x-account-token`、`x-role-token` 和会话 Cookie `ak-user-center`。

### A.1.1 卡池分类

`GET /user/api/inquiry/gacha/cate?uid=12345678`

`uid` 为游戏内显示的 UID。`data` 列出可查询的卡池分类。每项的 `id` 为[分类代号](#a3-明日方舟卡池分类-category)，`name` 为显示名称，可能包含换行符。

```json
{
  "code": 0,
  "data": [
    { "id": "normal", "name": "标准寻访" },
    { "id": "anniver_fest", "name": "限定寻访\n庆典" }
  ],
  "msg": ""
}
```

### A.1.2 寻访记录

`GET /user/api/inquiry/gacha/history?uid=12345678&category=normal&size=10`

| 参数 | 含义 |
|---|---|
| `uid` | 游戏内显示的 UID |
| `category` | [卡池分类](#a11-卡池分类)返回的 `id`。同一分类可包含多个卡池 |
| `size` | 每页的记录条数 |
| `pos`、`gachaTs` | 首次查询时省略，翻页时取本页最后一条记录的对应值 |

```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "poolId": "NORM_EXAMPLE_01",
        "poolName": "常驻标准寻访",
        "charId": "char_103_angel",
        "charName": "能天使",
        "rarity": 5,
        "isNew": true,
        "gachaTs": "1770697079082",
        "pos": 5
      }
    ],
    "hasMore": true
  },
  "msg": ""
}
```

`data.list` 按寻访时间从新到旧排列，每条记录对应一次抽取。`category` 仅用于查询，返回的记录中不含该字段。

| 记录字段 | 含义 |
|---|---|
| `poolId`、`poolName` | 卡池 ID 和名称 |
| `charId`、`charName` | 干员 ID 和名称 |
| `rarity` | 干员星级减 1。上例中的 `5` 表示 6★ |
| `isNew` | 是否首次获得该干员 |
| `gachaTs` | 寻访时间，以字符串表示的 Unix 毫秒时间戳 |
| `pos` | 本次寻访中的抽取位置，从 0 开始。单抽为 `0` |

同一次十连的十条记录共用一个 `gachaTs`，按 `pos` 从 `9` 到 `0` 依次返回。上例中，`pos` 为 `5`，表示博士在第 6 抽获得了能天使。

`data.hasMore` 为 `true` 时，可继续查询下一页。若上例中的记录位于页末，下一页使用 `pos=5&gachaTs=1770697079082`，其余参数不变。

### A.1.3 角色资料

`GET /user/api/role/info?source_from=&share_type=&share_by=`

```json
{
  "code": 0,
  "data": { "channelId": 1, "uid": "12345678", "name": "示例博士" },
  "msg": ""
}
```

`data.name` 为博士的昵称，`data.uid` 为查询寻访记录时使用的 UID。`data.channelId` 为渠道编号，对应[账号绑定信息](#a10-账号绑定与角色)中的 `channelMasterId`。

## A.2 明日方舟寻访记录（旧接口）

此接口已停用。原地址前缀为 `https://ak.hypergryph.com`。

`GET /user/api/inquiry/gacha?page=1&token={token}&channelId=1`

| 参数 | 含义 |
|---|---|
| `page` | 查询页码 |
| `token` | 查询凭据 |
| `channelId` | 渠道编号，`1` 为官服，`2` 为 B 服 |

```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "ts": 1718000000,
        "pool": "常驻标准寻访",
        "chars": [
          { "name": "红豆", "rarity": 3, "isNew": true }
        ]
      }
    ],
    "pagination": { "current": 1, "total": 1 }
  },
  "msg": ""
}
```

旧接口将各卡池的寻访记录合并后分页返回。`data.pagination.current` 为当前页码。

在 `data.list` 中，单抽和十连各占一条记录。`chars` 按抽取顺序列出本次寻访获得的所有干员。旧接口提供卡池和干员的名称，未提供相应的 ID。

| 记录字段 | 含义 |
|---|---|
| `ts` | 寻访时间，以整数表示的 Unix 秒级时间戳 |
| `pool` | 卡池名称 |
| `chars[].name` | 干员名称 |
| `chars[].rarity` | 干员星级减 1。上例中的 `3` 表示 4★ |
| `chars[].isNew` | 是否首次获得该干员 |

## A.3 明日方舟卡池分类 `category`

[寻访记录](#a12-寻访记录)的查询参数 `category` 取自[卡池分类](#a11-卡池分类)返回的 `id`。

| `category` | 名称 |
|---|---|
| `normal` | 标准寻访 |
| `classic` | 中坚寻访 |
| `spring_fest` | 限定寻访·春节 |
| `summer_fest` | 限定寻访·夏季 |
| `anniver_fest` | 限定寻访·庆典 |
| `MH_02`、`P3R_01` 等 | 联动寻访，代号随活动而异 |

同一分类下的卡池 ID 可有不同前缀。例如，中坚寻访（`classic`）的卡池 ID 可分别以 `CLASSIC_DOUBLE` 或 `FESCLASSIC` 开头。

## A.4 终末地干员卡池 `pool_type`

查询[干员寻访记录](#a43-干员寻访记录)时，`pool_type` 指定卡池类型。下表列出各类型已知的卡池 ID 前缀。

| `pool_type` | `poolId` 前缀 |
|---|---|
| `E_CharacterGachaPoolType_Special` | `special_` |
| `E_CharacterGachaPoolType_Standard` | `standard` |
| `E_CharacterGachaPoolType_Rerun` | `rerun_chr_` |
| `E_CharacterGachaPoolType_Joint` | `joint_` |
| `E_CharacterGachaPoolType_Beginner` | `beginner` |

干员寻访与[武库申领](#a5-终末地武器卡池-pooltype)的记录查询接口共用以下参数。各服的接口地址见[附录 A.8](#a8-终末地服务器-serverid)。

| 参数 | 含义 |
|---|---|
| `lang` | 显示语言，如 `zh-cn`、`en-us`、`ja-jp` |
| `token` | 角色的查询凭据 |
| `server_id` | 角色所在服务器的 ID，见[账号绑定信息](#a10-账号绑定与角色)中的 `serverId` |

### A.4.1 寻访页签

`GET /api/record/char/meta?lang=zh-cn&token={token}&server_id=1`

```json
{
  "code": 0,
  "data": {
    "tabs": [
      { "key": "special", "label": "", "poolType": "E_CharacterGachaPoolType_Special" },
      { "key": "rerun", "label": "", "poolType": "E_CharacterGachaPoolType_Rerun" },
      { "key": "normal", "label": "", "poolType": "E_CharacterGachaPoolType_Standard" }
    ],
    "beginnerPullCount": 40
  },
  "msg": ""
}
```

`data.tabs` 列出寻访记录页当前显示的页签，未必涵盖所有往期卡池。`data.beginnerPullCount` 为启程寻访的累计抽取次数。

| 页签字段 | 含义 |
|---|---|
| `key` | 页签代号 |
| `label` | 页签名称，可能为空字符串 |
| `poolType` | 查询寻访记录时使用的 `pool_type` |
| `poolId` | 部分页签提供卡池 ID，对应查询参数 `pool_id` |

例如，选择 `normal` 页签时，查询参数为 `pool_type=E_CharacterGachaPoolType_Standard`。

### A.4.2 特殊卡池

`GET /api/record/char/pool?lang=zh-cn&token={token}&server_id=1`

此接口列出当前开放的特殊寻访卡池，如下例中的「辉光庆典」。每项包含卡池 ID（`poolId`）和名称（`poolName`）。没有开放的特殊寻访卡池时，`data` 为空数组。

```json
{
  "code": 0,
  "data": [
    { "poolId": "joint_1_2_2", "poolName": "辉光庆典" }
  ],
  "msg": ""
}
```

### A.4.3 干员寻访记录

`GET /api/record/char?lang=zh-cn&pool_type=E_CharacterGachaPoolType_Special&token={token}&server_id=1`

本例查询 `E_CharacterGachaPoolType_Special` 类型的卡池。若[寻访页签](#a41-寻访页签)提供 `poolId`，可通过 `pool_id` 指定卡池。

```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "kind": "gift_intel_book",
        "nameText": "寻访情报书",
        "poolId": "special_1_6_1",
        "poolName": "万物更新",
        "poolVersion": null,
        "gachaTs": "1792037871684",
        "seqId": "1056"
      },
      {
        "kind": "draw",
        "nameText": "祀",
        "poolId": "special_1_6_1",
        "poolName": "万物更新",
        "poolVersion": null,
        "charId": "chr_0036_jsspsi",
        "charName": "祀",
        "rarity": 6,
        "isFree": false,
        "isNew": true,
        "gachaTs": "1792037743436",
        "seqId": "1025"
      }
    ],
    "hasMore": true
  },
  "msg": ""
}
```

`data.list` 按序列号从大到小列出抽取和赠礼。上例节选自「万物更新」特许寻访。管理员先获得 6★ 干员祀（`seqId` 为 `"1025"`），随后获赠寻访情报书（`seqId` 为 `"1056"`）。

| 记录字段 | 含义 |
|---|---|
| `kind` | [条目类型](#a7-终末地条目类型-kind)，区分抽取和各类赠礼 |
| `nameText` | 干员或赠礼的显示名称 |
| `poolId`、`poolName` | 卡池 ID 和名称 |
| `poolVersion` | 卡池复刻期次，可能为 `null` |
| `charId`、`charName` | 干员 ID 和名称 |
| `rarity` | 干员星级，`6` 表示 6★ |
| `isFree` | 是否为免费寻访 |
| `isNew` | 是否首次获得该干员 |
| `gachaTs` | 寻访时间，以字符串表示的 Unix 毫秒时间戳 |
| `seqId` | 序列号，以十进制数字字符串表示 |

**分页查询**

干员寻访和武库申领各有一组独立的序列号，翻页方式相同。首次查询时省略 `seq_id`。若 `data.hasMore` 为 `true`，下一页请求中的 `seq_id` 取本页最后一条记录的 `seqId`，其余参数不变。最后一条为赠礼时，也使用该条记录的序列号。

上例中，最后一条记录的 `seqId` 为 `"1025"`，下一页使用 `seq_id=1025`。

### A.4.4 重构寻访统计

`GET /api/record/char/rerun-counts?lang=zh-cn&token={token}&server_id=1`

```json
{
  "code": 0,
  "data": [
    {
      "poolId": "rerun_chr_yvonne",
      "poolName": "绚丽异彩",
      "imageUrl": "https://example.org/portrait.png",
      "totalPullCount": 70,
      "online": true
    }
  ],
  "msg": ""
}
```

`data` 按卡池列出累计抽取次数（`totalPullCount`）和开放状态（`online`）。上例中，「绚丽异彩」仍在开放，累计抽取 70 次。每次抽取的时间和序列号可通过[干员寻访记录](#a43-干员寻访记录)查询。

## A.5 终末地武器卡池 `poolType`

武器卡池列表和申领记录均以 `poolType` 表示卡池类型。查询参数 `lang`、`token`、`server_id` 的含义与[干员寻访](#a4-终末地干员卡池-pool_type)相同。

| `poolType` | `poolId` 前缀 |
|---|---|
| `normal` | `weaponbox_`。1.5 及更早版本的部分卡池使用 `weponbox_` |
| `rerun` | `rerun_wpn_` |

### A.5.1 武器卡池列表

`GET /api/record/weapon/pool?lang=zh-cn&token={token}&server_id=1`

```json
{
  "code": 0,
  "data": [
    {
      "poolId": "rerun_wpn_yvonne",
      "poolName": "点绘申领",
      "poolType": "rerun",
      "online": true
    },
    {
      "poolId": "weaponbox_1_6_1",
      "poolName": "篆玉申领",
      "poolType": "normal",
      "online": false
    }
  ],
  "msg": ""
}
```

`data` 列出各武器卡池的 ID、名称、类型和开放状态。上例中，「点绘申领」正在开放（`online` 为 `true`），「篆玉申领」已结束（`online` 为 `false`）。

### A.5.2 武库申领记录

`GET /api/record/weapon?lang=zh-cn&pool_id=weaponbox_1_6_1&token={token}&server_id=1`

| 查询范围 | 卡池参数 |
|---|---|
| 全部武器卡池 | 省略 `pool_id` 和 `pool_ids` |
| 单个卡池 | `pool_id` 取自[武器卡池列表](#a51-武器卡池列表)中的 `poolId` |
| 一组重构申领卡池 | `pool_ids` 为各卡池的 `poolId`，以英文逗号分隔 |

```json
{
  "code": 0,
  "data": {
    "list": [
      {
        "kind": "gift_weapon",
        "nameText": "玉中身",
        "giftRewardLabel": "篆玉赠礼",
        "poolId": "weaponbox_1_6_1",
        "poolName": "篆玉申领",
        "poolType": "normal",
        "poolVersion": null,
        "gachaTs": "1794377162494",
        "seqId": "290"
      },
      {
        "kind": "gift_weapon_box",
        "nameText": "补充武库箱·篆玉",
        "poolId": "weaponbox_1_6_1",
        "poolName": "篆玉申领",
        "poolType": "normal",
        "poolVersion": null,
        "gachaTs": "1792038254843",
        "seqId": "119"
      },
      {
        "kind": "draw",
        "nameText": "玉中身",
        "poolId": "weaponbox_1_6_1",
        "poolName": "篆玉申领",
        "poolType": "normal",
        "poolVersion": null,
        "weaponId": "wpn_claym_0018",
        "weaponName": "玉中身",
        "weaponType": "E_WeaponType_Claymores",
        "rarity": 6,
        "isNew": true,
        "gachaTs": "1792037982199",
        "seqId": "60"
      }
    ],
    "hasMore": true
  },
  "msg": ""
}
```

上例节选自「篆玉申领」。管理员两次获得 6★ 双手剑「玉中身」，一次为抽取（`seqId` 为 `"60"`），一次为赠礼（`seqId` 为 `"290"`）。赠礼记录中，`nameText` 为「玉中身」，`giftRewardLabel` 为「篆玉赠礼」，未列出 `weaponId`、`weaponName`、`weaponType`、`rarity` 和 `isNew`。

序列号为 `"119"` 的记录为武库箱赠礼（`gift_weapon_box`），`nameText` 为「补充武库箱·篆玉」。

| 记录字段 | 含义 |
|---|---|
| `kind` | [条目类型](#a7-终末地条目类型-kind)，区分抽取和各类赠礼 |
| `nameText` | 武器或赠礼的显示名称 |
| `poolId`、`poolName` | 卡池 ID 和名称 |
| `poolType` | [武器卡池类型](#a5-终末地武器卡池-pooltype) |
| `poolVersion` | 卡池复刻期次，可能为 `null` |
| `weaponId`、`weaponName` | 武器 ID 和名称 |
| `weaponType` | [武器类型](#a6-终末地武器类型-weapontype) |
| `rarity` | 武器星级，`6` 表示 6★ |
| `isNew` | 是否首次获得该武器 |
| `giftRewardLabel` | 赠礼名称，见于 `kind` 为 `gift_weapon` 的记录 |
| `gachaTs` | 申领时间，以字符串表示的 Unix 毫秒时间戳 |
| `seqId` | 序列号，以十进制数字字符串表示 |

[翻页方式](#a43-干员寻访记录)与干员寻访相同。上例中，下一页使用 `seq_id=60`。没有申领记录时，`data.list` 为空数组，`data.hasMore` 为 `false`。

### A.5.3 重构申领统计

`GET /api/record/weapon/rerun-counts?lang=zh-cn&token={token}&server_id=1`

```json
{
  "code": 0,
  "data": [],
  "msg": ""
}
```

本例中，`data` 为空数组。即使某个重构申领卡池未列入统计结果，仍可能查到该卡池的[申领记录](#a52-武库申领记录)。

## A.6 终末地武器类型 `weaponType`

[武库申领记录](#a52-武库申领记录)中的 `weaponType` 表示武器类型。

| `weaponType` | 武器类型 |
|---|---|
| `E_WeaponType_Sword` | 单手剑 |
| `E_WeaponType_Claymores` | 双手剑 |
| `E_WeaponType_Lance` | 长柄武器 |
| `E_WeaponType_Pistol` | 手铳 |
| `E_WeaponType_Wand` | 施术单元 |

## A.7 终末地条目类型 `kind`

[干员寻访](#a43-干员寻访记录)和[武库申领](#a52-武库申领记录)的查询路径分别为 `/api/record/char` 和 `/api/record/weapon`。路径末尾的 `char` 和 `weapon` 为记录类型代号。响应中的 `kind` 用于区分抽取与赠礼。

| `kind` | 查询接口 | 含义 |
|---|---|---|
| `draw` | 干员寻访、武库申领 | 抽取 |
| `gift_intel_book` | 干员寻访 | 赠送寻访情报书 |
| `gift_operator_token` | 干员寻访 | 赠送干员信物，对应当期获取概率提升的干员 |
| `gift_weapon_box` | 武库申领 | 赠送补充武库箱 |
| `gift_weapon` | 武库申领 | 赠送武器，`giftRewardLabel` 为赠礼名称 |
| `gift` | 武库申领 | 武器赠礼（仅见于官方申领记录页） |

每条赠礼均有独立的 `seqId`，不计入抽取次数。

## A.8 终末地服务器 `serverId`

[国服记录页](https://ef-webview.hypergryph.com/page/gacha_char)与[国际服记录页](https://ef-webview.gryphline.com/page/gacha_char)使用相同的接口路径。查询时按角色所在服务器选择地址前缀，`server_id` 取自[角色信息](#a10-账号绑定与角色)中的 `serverId`。

| `serverId` | 服务器 | 地址前缀 | 服务器时区 |
|---|---|---|---|
| `1` | 国服（官服、B 服） | `https://ef-webview.hypergryph.com` | UTC+8 |
| `2` | 国际服 Asia | `https://ef-webview.gryphline.com` | UTC+8 |
| `3` | 国际服 Americas / Europe | `https://ef-webview.gryphline.com` | UTC−5 |

服务器时区见[卡池配置](#a9-终末地卡池配置)中的 `timezone`。寻访与申领记录使用 Unix 时间戳，`gachaTs` 的值不随时区变化。

## A.9 终末地卡池配置

`GET /api/content?lang=zh-cn&pool_id=standard&server_id=1`

卡池配置可公开查询，无须角色凭据。`lang` 指定显示语言，`pool_id` 为卡池 ID，`server_id` 为服务器 ID。下例节选自国服[基础寻访](https://ef-webview.hypergryph.com/api/content?lang=zh-cn&pool_id=standard&server_id=1)的配置，`all` 中仅列出一名干员。

```json
{
  "code": 0,
  "data": {
    "pool": {
      "pool_gacha_type": "char",
      "pool_name": "基础寻访",
      "pool_type": "normal",
      "version_num": "0",
      "up6_name": "",
      "up6_image": "",
      "up6_avatar": "",
      "up5_name": "",
      "up5_image": "",
      "up6_item_name": "",
      "rotate_image": "",
      "ticket_name": "",
      "ticket_ten_name": "",
      "all": [
        { "id": "chr_0023_antal", "name": "安塔尔", "rarity": 4 }
      ],
      "rotate_list": []
    },
    "timezone": 8
  },
  "msg": ""
}
```

| `data` 中的字段 | 含义 |
|---|---|
| `pool.pool_gacha_type` | 卡池类别。`char` 为干员寻访，`weapon` 为武库申领 |
| `pool.pool_name` | 卡池名称 |
| `pool.pool_type` | 卡池分类，如 `normal`、`newbie`、`rerun` |
| `pool.version_num` | 卡池配置的版本号，以字符串表示 |
| `pool.all` | 卡池内可获得的干员或武器列表 |
| `timezone` | 服务器时区相对 UTC 的偏移量，单位为小时 |

- **卡池分类**　上例中 `pool.pool_type` 为 `normal`。查询该卡池的[寻访记录](#a43-干员寻访记录)时，参数 `pool_type` 为 `E_CharacterGachaPoolType_Standard`。
- **复刻期次**　寻访和申领记录中的 `poolVersion` 表示复刻期次，与配置版本号 `pool.version_num` 含义不同。
- **武器类型**　卡池配置中的 `type` 为数值，[武库申领记录](#a52-武库申领记录)中的 `weaponType` 为字符串。

若指定卡池的配置不存在，接口可能返回 `{"code":40402,"msg":"Pool not found","data":{}}`。该卡池的 ID 和名称仍可能出现在历史记录中。

## A.10 账号绑定与角色

[鹰角账号中心](https://user.hypergryph.com/)的账号绑定接口地址前缀为 `https://binding-api-account-prod.hypergryph.com`。

`GET /account/binding/v1/binding_list?token={token}`

`token` 为账号查询凭据。可通过 `appCode` 指定游戏，如 `appCode=arknights`。下例列出同一账号下两款游戏的绑定信息。

```json
{
  "status": 0,
  "msg": "OK",
  "data": {
    "list": [
      {
        "appCode": "arknights",
        "appName": "明日方舟",
        "bindingList": [
          { "uid": "12345678", "channelName": "官服", "nickName": "示例博士" }
        ]
      },
      {
        "appCode": "endfield",
        "appName": "明日方舟：终末地",
        "bindingList": [
          {
            "uid": "987654321",
            "channelName": "官服",
            "roles": [
              {
                "roleId": "1234567890",
                "serverId": "1",
                "serverName": "China",
                "nickName": "示例管理员",
                "level": 53
              }
            ]
          }
        ]
      }
    ]
  }
}
```

`data.list` 按游戏分组。`appCode` 为游戏代号，`appName` 为游戏名称，`bindingList` 列出该游戏的账号绑定信息。`channelName` 和 `channelMasterId` 分别表示渠道名称和渠道编号。

| 游戏 | `appCode` | 游戏内显示的 UID | 示例值 |
|---|---|---|---|
| 明日方舟 | `arknights` | `bindingList[].uid` | `12345678` |
| 终末地 | `endfield` | `bindingList[].roles[].roleId` | `1234567890` |

同一终末地账号可绑定多个角色。上例中，账号的 `uid` 为 `987654321`。`roles` 中的每项对应一个角色，`roleId` 为角色 UID，`serverId` 为[服务器 ID](#a8-终末地服务器-serverid)。
