# AKIGF v1.0 (Draft)

[简体中文](../zh/akigf-v1.0.md)

> Arknights Interchangeable GachaLog Format Standards

| Item | Details |
|---|---|
| Status | Draft, open for public comment |
| Format version | [`v1.0`](#22-export-metadata-info) |
| File types | [AKIGF v1.0 and AKIGF v1.0 Signed](#12-file-types) |
| Requirements | [Import, export and the in-app statement of support](#13-declaring-support) |
| Structure | [JSON Schema](../../schema/akigf-v1.0.schema.json) (Draft 2020-12) |
| Examples | [Complete file](../../examples/akigf-v1.0-example.json), [extensions](../../examples/akigf-v1.0-extension.json), [signed file](../../examples/akigf-v1.0-signed-example.json) |
| Licensing | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for the specification, [MIT](https://opensource.org/license/mit) for the JSON Schema and examples |

> [!IMPORTANT]
> AKIGF is a community-led open standard. It is not affiliated with Hypergryph or GRYPHLINE. The names *Arknights* and *Arknights: Endfield* and the related game data belong to their respective rights holders.

## 1 Overview

### 1.1 Scope

AKIGF defines a common JSON format for exchanging headhunting and Arsenal Issue records from *Arknights* and *Arknights: Endfield* (hereafter *Endfield*) between apps. A single file can contain records for both games and multiple accounts per game.

The [JSON Schema](../../schema/akigf-v1.0.schema.json) defines the file structure. This specification defines field meanings, record order and the scope of an export. Each app decides how to obtain, merge, store, analyze and display records.

“Must” and “required” indicate requirements. “Should” and “should not” describe the preferred practice in most cases. “We recommend” and “we do not recommend” offer guidance.

### 1.2 File types

| Type | Format name | Description |
|---|---|---|
| Unsigned | **AKIGF v1.0** | Omits `signature`. Suitable for routine imports and exports. |
| Signed | **AKIGF v1.0 Signed** | Includes `signature`. Issued by a trusted online service. |

### 1.3 Declaring support

> [!IMPORTANT]
> For each game an app claims to support through AKIGF, it must provide **both import and export** of AKIGF files.
>
> The app’s interface must state that it supports AKIGF and include a link to [akigf.org](https://akigf.org/).

Signature verification is optional. Only trusted online services issue signed files. See [Section 6.1](#61-scope).

## 2 File structure

An AKIGF file is a UTF-8 encoded JSON document without a byte order mark (BOM). Keys within an object must be unique. Fields may appear in any order.

### 2.1 Top-level fields `Akigf`

Each game has its own account list. Accounts may appear in any order. For records from other games, see [Section 5.1](#51-new-game-content).

| Field | Type | Required | Description |
|---|---|---|---|
| `info` | [`Info`](#22-export-metadata-info) | ✓ | Export metadata |
| `signature` | [`Signature`](#23-signature-signature) | | File signature. Present only in signed files. |
| `arknights` | [`ArknightsAccount[]`](#31-account-arknightsaccount) | | List of *Arknights* accounts. Omitting this field is equivalent to supplying an empty array. |
| `endfield` | [`EndfieldAccount[]`](#41-account-endfieldaccount) | | List of *Endfield* accounts. Omitting this field is equivalent to supplying an empty array. |

An export may cover selected games, accounts or records. We recommend treating a complete headhunting or Arsenal Issue pull as the smallest unit of export. If the source contains only part of a ten-pull, the available records may still be exported.

Unless otherwise specified, we recommend that subsequent exports preserve the original fields, types and values of the selected records and their accounts, including any data the app does not recognize.

### 2.2 Export metadata `Info`

| Field | Type | Required | Description |
|---|---|---|---|
| `format` | `string` | ✓ | Format name. Always `AKIGF`. |
| `version` | `string` | ✓ | Format version in the form `v{major}.{minor}`, such as `v1.0` |
| `export_app` | `string` | ✓ | Name of the app that exported the file |
| `export_app_version` | `string` | ✓ | Version of the app that exported the file |
| `export_timestamp` | `int` | ✓ | Export time as a Unix timestamp in milliseconds |

Minor versions within the same major version must remain backward compatible.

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

### 2.3 Signature `Signature`

In a signed file, `signature` has four required fields. With [`AKIGF-RSA-PSS-v1`](#62-signing-a-file), the object contains only these four fields. Other signature schemes may define additional fields.

| Field | Type | Required | Description |
|---|---|---|---|
| `profile` | `string` | ✓ | Signature scheme and version. This specification uses `AKIGF-RSA-PSS-v1`. |
| `provider` | `string` | ✓ | Provider ID assigned by AKIGF |
| `kid` | `string` | ✓ | Public key fingerprint used to look up the key |
| `value` | `string` | ✓ | Signature value |

The following excerpt shows the `signature` object from the [signed example](../../examples/akigf-v1.0-signed-example.json). To verify the signature, use the complete file and its [public key](../../examples/keys/akigf-example.json).

```json
{
  "profile": "AKIGF-RSA-PSS-v1",
  "provider": "akigf-example",
  "kid": "RgJhYStSWCRNuw2nTOzwXPXclLPXS_9YLHq1u7cQ0iw",
  "value": "h7QbzVGMGDN_2Ya8RuJPQDbFM9_9kIZh1mz7CX87qY4WLlbUucHqs_XQ7xhsjarSd3P18ZO1imRH94WwjRs5JtEgiKU0e8uUKB_h4K1TZKp_HK1WXJtl-4YzUkSgOp4UZXD2W8_uZkiVN2dNeD7pQFMKhmkKf_L-HHljqa-Sco7CGCe-wHRP_IrqdMfpAzcZLwLlHem54AwsGNF5VGWs3rbsh3eTt3PZMCFdu5nC-lqpM37olIqcsNgIKUqVt8wEu-AWUCrvH2AmA4E3IwleTGq0Sgi2CMYCZ7-58PxGQ-Tw8M_34m7p7n1YQo2lH7_dslL89E2uJORPO3QOkr_HDs8j1NQGx5s3bqLVB2yoMbpOVIcuzQisDpEadvCy1vRzdoBfBwOP6d7NRWcrsSGaitoFkXFYF8-3DIchKoHpmsY4pDfbPdVAb_nDW4G86-MkDQukFuZXYfGSGVFzu52IJsb-qwP2kLBK-Id2jOyiy3qpLiKwl9kWhjF1Gb0M2dIX"
}
```

## 3 Arknights `arknights`

### 3.1 Account `ArknightsAccount`

| Field | Type | Required | Description |
|---|---|---|---|
| `uid` | `string` | ✓ | UID shown in the game |
| `channelMasterId` | `int` | | Channel ID (1 for the official server, 2 for Bilibili) |
| `list` | [`ArknightsEvent[]`](#32-headhunting-records-arknightsevent) | ✓ | Headhunting records, newest first |
| `legacy_list` | [`ArknightsLegacyEvent[]`](#33-legacy-records-arknightslegacyevent) | | Legacy records, newest first. Omitting this field is equivalent to supplying an empty array. |

The primary key for an *Arknights* account is `uid`. It must be unique among *Arknights* accounts in the file.

### 3.2 Headhunting records `ArknightsEvent`

In `list`, a single pull produces one record and a ten-pull produces ten.

| Field | Type | Required | Description |
|---|---|---|---|
| `gachaTs` | `string` | ✓ | Time of the pull as a 13-digit Unix timestamp in milliseconds. All draws in a ten-pull share the same timestamp. |
| `pos` | `int` | ✓ | Zero-based position of the draw within the pull. A single pull uses 0. A ten-pull uses 0–9. |
| `category` | `string` | | Banner category, such as `normal` or `classic` |
| `poolId` | `string` | ✓ | Banner ID |
| `poolName` | `string` | | Banner name |
| `charId` | `string` | ✓ | Operator ID |
| `charName` | `string` | | Operator name |
| `rarity` | `int` | ✓ | Zero-based rarity. 0 represents 1★ and 5 represents 6★. |
| `isNew` | `bool` | | Whether the player obtained this operator for the first time. Omitting the field leaves this unknown. A value of `false` means the operator had already been obtained. |

- The primary key for each record in `list` is `(gachaTs, pos)`. Each pair must be unique within the account.
- Records from all banners appear together in descending order of `gachaTs`. Ties are ordered by `pos`, highest first.

In the example below, the Doctor obtained Exusiai (能天使), a 6★ operator, on the sixth draw of a ten-pull. Both `pos` and `rarity` are `5`.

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

### 3.3 Legacy records `ArknightsLegacyEvent`

In `legacy_list`, a single pull and a ten-pull each produce one record.

Legacy records lack operator IDs, banner IDs and draw positions. Their timestamps are precise only to the second. We do not recommend adding legacy records to `list` by matching names or padding timestamps with zeros.

| Field | Type | Required | Description |
|---|---|---|---|
| `ts` | `int` | ✓ | Time of the pull as a Unix timestamp in seconds |
| `pool` | `string` | | Banner name. Setting the field to `unknown` or omitting it means the name is unknown. |
| `chars` | `ArknightsLegacyChar[]` | ✓ | Operators obtained in this pull, listed in order from the first draw. The array contains at least one operator. |

Each element of `chars` (`ArknightsLegacyChar`) represents one operator.

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | `string` | ✓ | Operator name |
| `rarity` | `int` | ✓ | Zero-based rarity. 0 represents 1★ and 5 represents 6★. |
| `isNew` | `bool` | | Whether the player obtained this operator for the first time. Omitting the field leaves this unknown. A value of `false` means the operator had already been obtained. |

- The primary key for each record in `legacy_list` is `ts`. Each value must be unique within the account.
- Records appear in descending order of `ts`.
- If `list` already contains the complete pull, omit it from `legacy_list`.

```json
{
  "ts": 1718000000,
  "pool": "常驻标准寻访",
  "chars": [ { "name": "红豆", "rarity": 3, "isNew": true } ]
}
```

## 4 Endfield `endfield`

### 4.1 Account `EndfieldAccount`

| Field | Type | Required | Description |
|---|---|---|---|
| `serverId` | `string` | ✓ | Server ID (`1` for mainland China, `2` and `3` for the international servers) |
| `roleId` | `string` | ✓ | UID shown in the game |
| `uid` | `string` | | The `uid` field in the account linking data. A single `uid` may be associated with multiple player profiles. |
| `channelMasterId` | `int` | | Channel ID (1 for the official server, 2 for Bilibili, 6 for the international servers) |
| `lang` | `string` | | Language used for names in the records, such as `zh-cn`. Omission means the language is unknown. |
| `list` | [`EndfieldEvent[]`](#42-common-fields-endfieldevent) | ✓ | Headhunting and Arsenal Issue records. Within each record type, records appear newest first and known sequence numbers decrease strictly in numerical value. |

The primary key for an *Endfield* account is `(serverId, roleId)`. Each pair must be unique within the file.

- `serverId` identifies the server. The UID shown in the game corresponds to `roleId`.
- In the account linking data, a single `uid` may be associated with multiple player profiles. Subsequent exports must preserve an existing `uid`.

### 4.2 Common fields `EndfieldEvent`

In *Endfield* records, the placeholder `unknown` applies only to `record_type`, `seqId` and `kind`. We recommend retaining unrecognized values as received.

| Field | Type | Required | Description |
|---|---|---|---|
| `record_type` | `string` | ✓ | Record type, such as `char` or `weapon`. Use `unknown` if the type is unknown. |
| `seqId` | `string` | ✓ | Official sequence number. If it cannot be determined or `record_type` is `unknown`, use `unknown` and omit `seq_id_source`. |
| `seq_id_source` | `string` | | Source of the sequence number. Omit this field for a number taken directly from the game. Use `batch_end` for a number reconstructed from the [final draw number](#45-sequence-numbers-and-record-order), determined by the actual order of draws. |
| `kind` | `string` | ✓ | Entry kind, such as `draw` for a draw or `gift_intel_book` for a gift. Use `unknown` if unspecified. |
| `nameText` | `string` | | Display name of the entry. For some gifts, this is the only field that identifies the item. |
| `rarity` | `int` | | Star rating. If present, it must be a positive integer. For example, 6 represents 6★. Required for draws (`kind` is `draw`) in operator headhunting (`char`) and Arsenal Issue (`weapon`). |
| `isNew` | `bool` | | Whether the player obtained the item for the first time. Omitting the field leaves this unknown. A value of `false` means the item had already been obtained. |
| `gachaTs` | `string` | ✓ | Time of the entry as a 13-digit Unix timestamp in milliseconds. Use `000` for the last three digits if the time is precise only to the second. All draws in a ten-pull share the same timestamp. |
| `poolId` | `string` | ✓ | Banner ID |
| `poolName` | `string` | | Banner name |
| `poolVersion` | `int \| null` | | Rerun number of the banner. If the original value is `null`, it must remain `null`. |

A `record_type` of `char` denotes [operator headhunting](#43-operator-headhunting-endfieldcharevent). A value of `weapon` denotes [Arsenal Issue](#44-arsenal-issue-endfieldweaponevent). When the game adds a record type, use its record type code.

For new or unknown record types (`EndfieldOtherEvent`), the table above defines the required fields. The star rating, item ID and name remain optional even when `kind` is `draw`.

### 4.3 Operator headhunting `EndfieldCharEvent`

| Field | Type | Required | Description |
|---|---|---|---|
| `record_type` | `string` | ✓ | Always `char` |
| `pool_type` | `string` | | Operator banner type, such as `E_CharacterGachaPoolType_Special` |
| `charId` | `string` | | Operator ID. A draw record includes at least one of `charId` and `charName`. |
| `charName` | `string` | | Operator name |
| `isFree` | `bool` | | Whether the pull was free. Omitting the field leaves this unknown. A value of `false` means the pull was not free. |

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

### 4.4 Arsenal Issue `EndfieldWeaponEvent`

| Field | Type | Required | Description |
|---|---|---|---|
| `record_type` | `string` | ✓ | Always `weapon` |
| `poolType` | `string` | | Weapon banner type, such as `normal` or `rerun` |
| `weaponId` | `string` | | Weapon ID. A draw record includes at least one of `weaponId` and `weaponName`. |
| `weaponName` | `string` | | Weapon name |
| `weaponType` | `string` | | Weapon type, such as `E_WeaponType_Claymores` |
| `giftRewardLabel` | `string` | | Gift name |

The `poolType` field for Arsenal Issue and the `pool_type` field for operator headhunting use different sets of values.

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

### 4.5 Sequence numbers and record order

#### Sequence numbers

When both the record type and the official sequence number are known, `seqId` is a string of decimal digits without leading zeros, such as `"1025"`. An app-generated identifier cannot replace the official sequence number.

Within an account, all operator banners share one sequence of numbers and all weapon banners share another. When the sequence number is known, `(record_type, seqId)` is the record’s primary key and is unique within the account.

The **final draw number** is the official sequence number of the last draw in the original batch, based on the order in which the draws occurred. The ten draws in a ten-pull have consecutive sequence numbers. Each gift has its own sequence number and does not count toward the draw positions.

For example, the draws in a ten-pull have sequence numbers `"101"` through `"110"`. A Headhunting Dossier awarded afterward has sequence number `"111"`. The final draw number is `"110"` even if the records appear in reverse order. The table shows how to represent the sixth draw when it is the only one exported.

| Available information | `seqId` | `seq_id_source` |
|---|---|---|
| The record type is known and the game provides the sequence number for the sixth draw. | `"106"` | Omit |
| The record type is known. The sequence number is reconstructed from the final draw number and draw position (`110 − (10 − 6) = 106`). | `"106"` | `batch_end` |
| The sequence number cannot be determined or `record_type` is `unknown`. | `unknown` | Omit |

#### Record order

Within an account, records with the same `record_type` appear in descending order of `gachaTs`. Records of different types may be interleaved.

Within each record type, known sequence numbers appear in strictly descending numerical order, even when timestamps are equal. Gaps are allowed. Records with `seqId` set to `unknown` are excluded from this comparison. If records share a timestamp and their order cannot be determined, we recommend preserving their original order.

A subsequent export should preserve the relative order of records of the same type within the [scope of the export](#21-top-level-fields-akigf). Records with unknown sequence numbers should remain separate even when their contents are identical.

For example, three headhunting records share a timestamp and have `seqId` values of `"1000"`, `"unknown"` and `"999"` in that order. If only the last two are exported, `"unknown"` still precedes `"999"`.

### 4.6 Draws and gifts

| `kind` | Counts as a draw |
|---|---|
| `draw` | Yes |
| Known gift kinds: `gift_intel_book`, `gift_operator_token`, `gift_weapon_box`, `gift_weapon` and `gift` | No |
| `unknown` or an unrecognized kind | Undetermined |

The value of `kind` comes from the entry kind specified in the record. Other fields, such as the star rating, cannot be used to infer or change it. An export must retain all selected gifts and all selected entries whose status as a draw is undetermined.

Existing operator and weapon IDs must be preserved. `nameText` cannot replace the ID or name of an operator or weapon.

For gifts, use the `rarity` from the original record. If the record gives no star rating, omit the field. A value of `0` is invalid.

## 5 Extensions

### 5.1 New game content

A file may include new banners, fields and values as soon as a game introduces them.

| Addition | How to represent it | Example |
|---|---|---|
| Banner or banner type | Use the game’s banner ID and type code. | `"pool_type": "E_CharacterGachaPoolType_NewType"` |
| Entry kind, weapon type or similar value | Use the value supplied by the game. | `"kind": "gift_new"` |
| Field | Use the original object and preserve the field’s name, type and value, including empty strings and `null`. | `"newOfficialField": null` |
| *Endfield* record type | Set `record_type` as described in [Section 4.2](#42-common-fields-endfieldevent). | `"record_type": "newtype"` |
| Game outside the scope of the standard | Use the game’s `appCode` as a top-level key. We recommend an array of accounts, each with a `list` of records ordered newest first. This version leaves the structure under that key open. | `"newgame": [{ "uid": "12345678", "list": [] }]` |

### 5.2 Custom fields

Apps may add custom fields at the top level, in `info`, and in accounts and records. The [`signature`](#23-signature-signature) object contains only the fields defined by the signature scheme.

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

- Custom field names must differ from those defined by the game or this standard. We recommend prefixing them with the app name, as in `someapp_note`.
- When included in a file, fields defined by the game or this standard must remain in their original objects. Custom fields cannot replace them.
- If a subsequent export includes custom fields from another app, their contents must remain unchanged.
- To avoid losing precision, we recommend using strings for high-precision decimals and integers whose absolute value exceeds 2⁵³ − 1.

## 6 Signatures

A signature identifies the service that signed a file and allows the recipient to check whether the contents have changed since signing. It provides no encryption and cannot by itself establish the authenticity of the records.

### 6.1 Scope

- Local apps can exchange unsigned files directly. The absence of a signature does not affect a file’s validity.
- Only trusted online services issue signed files, and signing takes place on the server. The [AKIGF public key directory](../../website/en/keys.md) is the authoritative source for verification keys and their status.
- Signature verification is optional. An online service that needs to verify a file’s origin may choose to accept only files with a valid signature.

`signature.profile` identifies the signature scheme and its version independently of the file format version in `info.version`.

### 6.2 Signing a file

The signing service uses a 2048-, 3072- or 4096-bit RSA key. After key rotation, newly signed files retain the same `provider` and use the new public key’s fingerprint as `kid`.

**The signature covers every field except `signature.value`**, including all extension fields.

1. Set the following three fields in `signature`, leaving `value` absent for now.
   - Set `profile` to `AKIGF-RSA-PSS-v1`.
   - Set `provider` to the provider ID assigned by AKIGF. The ID is 1 to 64 characters long and contains only lowercase ASCII letters, digits and hyphens. It must begin and end with a letter or digit.
   - Set `kid` to the public key fingerprint. Encode the public key’s `SubjectPublicKeyInfo` structure in DER, compute the SHA-256 digest of those bytes and encode the digest as a 43-character unpadded Base64url string.
2. Canonicalize the entire file according to [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785) (JCS) and encode the result as UTF-8 bytes.
3. Concatenate the prefix `AKIGF-RSA-PSS-v1`, a single line feed (`0x0A`) and the bytes from step 2, in that order. The result is the input to the signature algorithm.
4. Sign that input with the private key using PS256 (RSA-PSS), SHA-256, MGF1 with SHA-256 and a 32-byte salt.
5. Encode the signature as unpadded Base64url and write it to `signature.value`. For 2048-, 3072- and 4096-bit keys, the encoded signature is 342, 512 and 683 characters long, respectively.

The following example shows the input to the signature algorithm for a file with empty account lists for both games.

```text
AKIGF-RSA-PSS-v1
{"arknights":[],"endfield":[],"info":{"export_app":"SomeApp","export_app_version":"1.0.0","export_timestamp":1796436000000,"format":"AKIGF","version":"v1.0"},"signature":{"kid":"RgJhYStSWCRNuw2nTOzwXPXclLPXS_9YLHq1u7cQ0iw","profile":"AKIGF-RSA-PSS-v1","provider":"akigf-example"}}
```

Changes to indentation or the order of object fields leave the canonical form unchanged. Adding or removing fields, changing field values or reordering array elements changes the input to the signature algorithm.

### 6.3 Verifying a signature

1. Check the file format and confirm that the app supports the signature scheme specified by `signature.profile`.
2. Remove `signature.value` from the original file and repeat steps 2 and 3 of [Section 6.2](#62-signing-a-file) to reconstruct the signed bytes.
3. Retrieve the public key with `GET https://akigf.org/v1/providers/{signature.provider}/keys/{signature.kid}.json`. Verification must use the latest key status in the AKIGF public key directory. The lookup result should not be cached.
4. Check that the returned `provider` and `kid` match the file. The value of `alg` must be `PS256` and `status` must be `active`. The `public_key` field contains the DER-encoded `SubjectPublicKeyInfo` of the key, represented as unpadded Base64url. Recompute the public key fingerprint as in step 1 of [Section 6.2](#62-signing-a-file). It must match `kid`.
5. Use the public key and the bytes reconstructed in step 2 to verify `signature.value` locally. The key lookup requires only the provider ID and the public key fingerprint. There is no need to upload the file.

Verification succeeds when all of these checks pass.

### 6.4 Changes to a file and re-signing

A modified, merged or re-exported file must omit the entire `signature` field or carry a new signature from a trusted online service.
