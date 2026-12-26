# Appendix A. Official APIs and known values (informative)

[简体中文](../zh/appendix-a.md)

This appendix covers the headhunting, Arsenal Issue and account APIs for *Arknights* and *Arknights: Endfield*. In the sample requests, `{token}` stands for a query credential. The response excerpts use fictional account and player information.

| Game | Record queries | Related endpoints and fields |
|---|---|---|
| Arknights | [Headhunting](#a12-headhunting-records), [legacy API (retired)](#a2-arknights-headhunting-records-legacy-api) | [Banner categories](#a11-banner-categories), [category codes](#a3-arknights-banner-categories-category), [player profile](#a13-player-profile) |
| Endfield | [Operator headhunting](#a43-operator-headhunting-records) | [Banner types](#a4-endfield-operator-banners-pool_type), [headhunting tabs](#a41-headhunting-tabs), [special banners](#a42-special-banners), [RE-Factor Headhunting statistics](#a44-re-factor-headhunting-statistics) |
| Endfield | [Arsenal Issue](#a52-arsenal-issue-records) | [Banner types](#a5-endfield-weapon-banners-pooltype), [banner list](#a51-weapon-banner-list), [RE-Factor Issue statistics](#a53-re-factor-issue-statistics), [weapon types](#a6-endfield-weapon-types-weapontype) |

For *Endfield*, see Sections A.7–A.9 for [entry kinds](#a7-endfield-entry-kinds-kind), [servers and API base URLs](#a8-endfield-servers-serverid) and [banner configuration](#a9-endfield-banner-configuration). [Linked accounts and player profiles](#a10-linked-accounts-and-player-profiles) covers UIDs and player information for both games.

## A.1 Arknights headhunting records

The [Arknights account center](https://ak.hypergryph.com/user/headhunting) shows headhunting records from the past 90 days. New records may take up to 30 minutes to appear.

The base URL for this section is `https://ak.hypergryph.com`. The sample requests omit the `x-account-token` and `x-role-token` headers and the `ak-user-center` session cookie.

### A.1.1 Banner categories

`GET /user/api/inquiry/gacha/cate?uid=12345678`

`uid` is the UID shown in the game. The `data` array lists the available banner categories. Each entry contains an `id` for the [category code](#a3-arknights-banner-categories-category) and a `name` for the display name, which may contain a line break.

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

### A.1.2 Headhunting records

`GET /user/api/inquiry/gacha/history?uid=12345678&category=normal&size=10`

| Parameter | Meaning |
|---|---|
| `uid` | UID shown in the game |
| `category` | An `id` returned by the [banner categories endpoint](#a11-banner-categories). One category can include several banners. |
| `size` | Number of records per page |
| `pos`, `gachaTs` | Omit both on the first request. For the next page, use the corresponding values from the last record on the current page. |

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

The entries in `data.list` appear newest first, with one entry per draw. The request uses `category` to select records. The returned records omit that field.

| Record field | Meaning |
|---|---|
| `poolId`, `poolName` | Banner ID and name |
| `charId`, `charName` | Operator ID and name |
| `rarity` | The operator’s star rating minus one. In the example, `5` represents 6★. |
| `isNew` | Whether the player obtained this operator for the first time |
| `gachaTs` | Time of the pull as a string containing a Unix timestamp in milliseconds |
| `pos` | Zero-based position of the draw. A single pull uses `0`. |

The ten records in a ten-pull share a `gachaTs`. The API returns them in descending order of `pos`, from `9` to `0`. In the example, `pos` is `5`, so the Doctor obtained Exusiai (能天使) on the sixth draw.

If `data.hasMore` is `true`, another page is available. If the example record is the last one on the page, the next request uses `pos=5&gachaTs=1770697079082` with all other parameters unchanged.

### A.1.3 Player profile

`GET /user/api/role/info?source_from=&share_type=&share_by=`

```json
{
  "code": 0,
  "data": { "channelId": 1, "uid": "12345678", "name": "示例博士" },
  "msg": ""
}
```

`data.name` is the Doctor’s nickname. `data.uid` is the UID used to retrieve headhunting records. The channel ID, `data.channelId`, corresponds to `channelMasterId` in the [account linking data](#a10-linked-accounts-and-player-profiles).

## A.2 Arknights headhunting records (legacy API)

This API has been retired. Its base URL was `https://ak.hypergryph.com`.

`GET /user/api/inquiry/gacha?page=1&token={token}&channelId=1`

| Parameter | Meaning |
|---|---|
| `page` | Page number |
| `token` | Query credential |
| `channelId` | Channel ID. `1` identifies the official server and `2` identifies Bilibili. |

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

The legacy API combined records from all banners before paginating them. The value of `data.pagination.current` was the current page number.

In `data.list`, a single pull and a ten-pull each occupied one entry. The `chars` array listed all operators obtained in that pull in draw order. The legacy API supplied banner and operator names without their IDs.

| Record field | Meaning |
|---|---|
| `ts` | Time of the pull as an integer Unix timestamp in seconds |
| `pool` | Banner name |
| `chars[].name` | Operator name |
| `chars[].rarity` | The operator’s star rating minus one. In the example, `3` represents 4★. |
| `chars[].isNew` | Whether the player obtained this operator for the first time |

## A.3 Arknights banner categories `category`

The `category` parameter for [headhunting records](#a12-headhunting-records) takes an `id` from the [banner categories endpoint](#a11-banner-categories).

| `category` | Name |
|---|---|
| `normal` | Standard Headhunting |
| `classic` | Kernel Headhunting |
| `spring_fest` | Limited Headhunting · Spring Festival |
| `summer_fest` | Limited Headhunting · Summer |
| `anniver_fest` | Limited Headhunting · Celebration |
| `MH_02`, `P3R_01` and others | Collaboration Headhunting. Codes vary by event. |

Banner IDs within one category may use different prefixes. For example, Kernel Headhunting (`classic`) banner IDs can begin with `CLASSIC_DOUBLE` or `FESCLASSIC`.

## A.4 Endfield operator banners `pool_type`

The `pool_type` parameter selects a banner type when querying [operator headhunting records](#a43-operator-headhunting-records). The table lists the known banner ID prefixes for each type.

| `pool_type` | `poolId` prefix |
|---|---|
| `E_CharacterGachaPoolType_Special` | `special_` |
| `E_CharacterGachaPoolType_Standard` | `standard` |
| `E_CharacterGachaPoolType_Rerun` | `rerun_chr_` |
| `E_CharacterGachaPoolType_Joint` | `joint_` |
| `E_CharacterGachaPoolType_Beginner` | `beginner` |

Operator headhunting and [Arsenal Issue](#a5-endfield-weapon-banners-pooltype) queries share the following parameters. See [Section A.8](#a8-endfield-servers-serverid) for each server’s base URL.

| Parameter | Meaning |
|---|---|
| `lang` | Display language, such as `zh-cn`, `en-us` or `ja-jp` |
| `token` | Query credential for the player profile |
| `server_id` | The player profile’s server ID, given by `serverId` in the [account linking data](#a10-linked-accounts-and-player-profiles) |

### A.4.1 Headhunting tabs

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

`data.tabs` lists the tabs currently visible on the headhunting history page. Some past banners may be absent. `data.beginnerPullCount` is the total number of draws made in New Horizons Headhunting.

| Tab field | Meaning |
|---|---|
| `key` | Tab code |
| `label` | Tab name. May be an empty string. |
| `poolType` | Value of `pool_type` for the headhunting record query |
| `poolId` | Banner ID, present on some tabs. Corresponds to the `pool_id` query parameter. |

For example, the `normal` tab uses `pool_type=E_CharacterGachaPoolType_Standard`.

### A.4.2 Special banners

`GET /api/record/char/pool?lang=zh-cn&token={token}&server_id=1`

This endpoint lists active Special Headhunting banners, such as Fest of Brilliance (辉光庆典) in the example below. Each entry gives the banner ID (`poolId`) and name (`poolName`). If no Special Headhunting banners are active, `data` is an empty array.

```json
{
  "code": 0,
  "data": [
    { "poolId": "joint_1_2_2", "poolName": "辉光庆典" }
  ],
  "msg": ""
}
```

### A.4.3 Operator headhunting records

`GET /api/record/char?lang=zh-cn&pool_type=E_CharacterGachaPoolType_Special&token={token}&server_id=1`

This request selects banners of type `E_CharacterGachaPoolType_Special`. If a [headhunting tab](#a41-headhunting-tabs) supplies a `poolId`, the request can specify that banner with `pool_id`.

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

`data.list` contains draws and gifts in descending order of sequence number. This excerpt is from the Rejuvenation (万物更新) Chartered Headhunting banner. The Endministrator first obtained the 6★ operator Si (祀, `seqId` `"1025"`) and later received a Headhunting Dossier (寻访情报书, `seqId` `"1056"`).

| Record field | Meaning |
|---|---|
| `kind` | [Entry kind](#a7-endfield-entry-kinds-kind), distinguishing draws from the different kinds of gifts |
| `nameText` | Display name of the operator or gift |
| `poolId`, `poolName` | Banner ID and name |
| `poolVersion` | Rerun number of the banner. May be `null`. |
| `charId`, `charName` | Operator ID and name |
| `rarity` | Operator star rating. `6` represents 6★. |
| `isFree` | Whether the pull was free |
| `isNew` | Whether the player obtained this operator for the first time |
| `gachaTs` | Time of the entry as a Unix timestamp in milliseconds, expressed as a string |
| `seqId` | Sequence number as a string of decimal digits |

**Pagination**

Operator headhunting and Arsenal Issue have independent sequence numbers and use the same pagination method. Omit `seq_id` on the first request. If `data.hasMore` is `true`, set `seq_id` to the `seqId` of the last entry on the current page, leaving the other parameters unchanged. This also applies when the last entry is a gift.

In the example, the last entry has `seqId` `"1025"`, so the next request uses `seq_id=1025`.

### A.4.4 RE-Factor Headhunting statistics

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

For each banner, `data` lists the total number of draws (`totalPullCount`) and whether the banner is active (`online`). In the example, Resplendent Spectrum (绚丽异彩) is still active and the player has made 70 draws. The [operator headhunting records](#a43-operator-headhunting-records) give the time and sequence number of each draw.

## A.5 Endfield weapon banners `poolType`

The weapon banner list and Arsenal Issue records both use `poolType` for the banner type. The `lang`, `token` and `server_id` parameters have the same meanings as in [operator headhunting queries](#a4-endfield-operator-banners-pool_type).

| `poolType` | `poolId` prefix |
|---|---|
| `normal` | `weaponbox_`. Some banners from version 1.5 or earlier use `weponbox_`. |
| `rerun` | `rerun_wpn_` |

### A.5.1 Weapon banner list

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

The `data` array gives the ID, name, type and availability of each weapon banner. In the example, Tag Artist Issue (点绘申领) is active (`online` is `true`) and Seal of Jade Issue (篆玉申领) has ended (`online` is `false`).

### A.5.2 Arsenal Issue records

`GET /api/record/weapon?lang=zh-cn&pool_id=weaponbox_1_6_1&token={token}&server_id=1`

| Scope | Banner parameters |
|---|---|
| All weapon banners | Omit both `pool_id` and `pool_ids`. |
| One banner | Set `pool_id` to a `poolId` from the [weapon banner list](#a51-weapon-banner-list). |
| A group of RE-Factor Issue banners | Set `pool_ids` to the `poolId` values of the banners, separated by commas. |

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

In this excerpt from Seal of Jade Issue (篆玉申领), the Endministrator obtained the 6★ greatsword Jade Vessel (玉中身) twice, once from a draw (`seqId` `"60"`) and once as a gift (`seqId` `"290"`). In the gift record, `nameText` is `"玉中身"` and `giftRewardLabel` is `"篆玉赠礼"`. The record omits `weaponId`, `weaponName`, `weaponType`, `rarity` and `isNew`.

The entry with `seqId` `"119"` records an Arms Offering Crate (`gift_weapon_box`) awarded as a gift. Its `nameText` value is `"补充武库箱·篆玉"`.

| Record field | Meaning |
|---|---|
| `kind` | [Entry kind](#a7-endfield-entry-kinds-kind), distinguishing draws from the different kinds of gifts |
| `nameText` | Display name of the weapon or gift |
| `poolId`, `poolName` | Banner ID and name |
| `poolType` | [Weapon banner type](#a5-endfield-weapon-banners-pooltype) |
| `poolVersion` | Rerun number of the banner. May be `null`. |
| `weaponId`, `weaponName` | Weapon ID and name |
| `weaponType` | [Weapon type](#a6-endfield-weapon-types-weapontype) |
| `rarity` | Weapon star rating. `6` represents 6★. |
| `isNew` | Whether the player obtained this weapon for the first time |
| `giftRewardLabel` | Gift name, found in records with `kind` set to `gift_weapon` |
| `gachaTs` | Time of the entry as a Unix timestamp in milliseconds, expressed as a string |
| `seqId` | Sequence number as a string of decimal digits |

[Pagination](#a43-operator-headhunting-records) works the same way as for operator headhunting. In this example, the next request uses `seq_id=60`. If there are no Arsenal Issue records, `data.list` is an empty array and `data.hasMore` is `false`.

### A.5.3 RE-Factor Issue statistics

`GET /api/record/weapon/rerun-counts?lang=zh-cn&token={token}&server_id=1`

```json
{
  "code": 0,
  "data": [],
  "msg": ""
}
```

In this example, `data` is an empty array. A RE-Factor Issue banner may still have [records](#a52-arsenal-issue-records) even if it is absent from the statistics.

## A.6 Endfield weapon types `weaponType`

The `weaponType` field in [Arsenal Issue records](#a52-arsenal-issue-records) identifies the weapon type.

| `weaponType` | Weapon type |
|---|---|
| `E_WeaponType_Sword` | Sword |
| `E_WeaponType_Claymores` | Greatsword |
| `E_WeaponType_Lance` | Polearm |
| `E_WeaponType_Pistol` | Handcannon |
| `E_WeaponType_Wand` | Arts Unit |

## A.7 Endfield entry kinds `kind`

The endpoints for [operator headhunting](#a43-operator-headhunting-records) and [Arsenal Issue](#a52-arsenal-issue-records) are `/api/record/char` and `/api/record/weapon`, respectively. The last path segments, `char` and `weapon`, are the record type codes. In the response, `kind` distinguishes draws from gifts.

| `kind` | Endpoint | Meaning |
|---|---|---|
| `draw` | Operator headhunting, Arsenal Issue | A draw |
| `gift_intel_book` | Operator headhunting | A Headhunting Dossier awarded as a gift |
| `gift_operator_token` | Operator headhunting | A token for the operator whose drop rate is increased on the current banner |
| `gift_weapon_box` | Arsenal Issue | An Arms Offering Crate awarded as a gift |
| `gift_weapon` | Arsenal Issue | A weapon awarded as a gift. `giftRewardLabel` gives the name of the gift. |
| `gift` | Arsenal Issue | A weapon gift. This value has only been observed on the official Arsenal Issue history page. |

Each gift has its own `seqId` and does not count as a draw.

## A.8 Endfield servers `serverId`

The history pages for [mainland China](https://ef-webview.hypergryph.com/page/gacha_char) and the [international servers](https://ef-webview.gryphline.com/page/gacha_char) use the same API paths. The player’s server determines the base URL. The `server_id` parameter corresponds to `serverId` in the [player profile](#a10-linked-accounts-and-player-profiles).

| `serverId` | Server | Base URL | Server time zone |
|---|---|---|---|
| `1` | Mainland China (official and Bilibili) | `https://ef-webview.hypergryph.com` | UTC+8 |
| `2` | International · Asia | `https://ef-webview.gryphline.com` | UTC+8 |
| `3` | International · Americas / Europe | `https://ef-webview.gryphline.com` | UTC−5 |

The `timezone` field in the [banner configuration](#a9-endfield-banner-configuration) gives the server’s UTC offset. Headhunting and Arsenal Issue records use Unix timestamps, so the value of `gachaTs` is independent of the time zone.

## A.9 Endfield banner configuration

`GET /api/content?lang=zh-cn&pool_id=standard&server_id=1`

Banner configurations are public and require no player credentials. The `lang` parameter sets the display language, `pool_id` identifies the banner and `server_id` identifies the server. The following excerpt from the [Basic Headhunting (基础寻访) configuration](https://ef-webview.hypergryph.com/api/content?lang=zh-cn&pool_id=standard&server_id=1) for mainland China lists one operator in `all`.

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

| Field in `data` | Meaning |
|---|---|
| `pool.pool_gacha_type` | Banner category. `char` denotes operator headhunting and `weapon` denotes Arsenal Issue. |
| `pool.pool_name` | Banner name |
| `pool.pool_type` | Banner type, such as `normal`, `newbie` or `rerun` |
| `pool.version_num` | Configuration version as a string |
| `pool.all` | List of operators or weapons available on the banner |
| `timezone` | Server offset from UTC in hours |

- **Banner type.** In the example, `pool.pool_type` is `normal`. The [headhunting records query](#a43-operator-headhunting-records) for this banner uses `E_CharacterGachaPoolType_Standard` as the `pool_type` parameter.
- **Rerun number.** In headhunting and Arsenal Issue records, `poolVersion` identifies the rerun. The configuration has a separate version number, `pool.version_num`.
- **Weapon type.** Banner configuration uses a numeric `type`. [Arsenal Issue records](#a52-arsenal-issue-records) use a string in `weaponType`.

If a banner configuration is unavailable, the endpoint may return `{"code":40402,"msg":"Pool not found","data":{}}`. The banner ID and name may still appear in past records.

## A.10 Linked accounts and player profiles

The [Hypergryph account center](https://user.hypergryph.com/) uses `https://binding-api-account-prod.hypergryph.com` as the base URL for linked accounts.

`GET /account/binding/v1/binding_list?token={token}`

The `token` parameter is an account query credential. The optional `appCode` parameter selects a game, as in `appCode=arknights`. The example shows both games linked to the same account.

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

`data.list` groups the results by game. Each group contains the game code (`appCode`), game name (`appName`) and list of linked accounts (`bindingList`). The channel name and ID appear in `channelName` and `channelMasterId`, respectively.

| Game | `appCode` | UID shown in the game | Example |
|---|---|---|---|
| Arknights | `arknights` | `bindingList[].uid` | `12345678` |
| Endfield | `endfield` | `bindingList[].roles[].roleId` | `1234567890` |

One *Endfield* account may have several player profiles. In this example, the account’s `uid` is `987654321`. Each entry in `roles` represents a player profile. The `roleId` is the in-game UID and the `serverId` identifies the [server](#a8-endfield-servers-serverid).
