# AKIGF — Arknights Interchangeable GachaLog Format Standards

[简体中文](../zh/README.md)

**AKIGF** is a community-led open standard for exchanging headhunting and Arsenal Issue records between apps for *Arknights* and *Arknights: Endfield*.

> [!NOTE]
> The [AKIGF v1.0 draft](akigf-v1.0.md) is open for public comment.

## Why we developed AKIGF

The rise of vibe coding has made it easier to build apps to suit individual preferences. Players of *Arknights* and *Arknights: Endfield* can design their own dashboards and decide how to present their headhunting and Arsenal Issue history.

Each project tends to store records in its own format. When players switch apps, they often cannot import their existing records directly. Developers spend time and effort adding support for each of those formats.

Drawing on [UIGF](https://uigf.org/en/standards/uigf.html), we created AKIGF to give developers a common format for importing and exporting records. That leaves more time for the features that make each app distinctive. Doctors and Endministrators can switch freely between their preferred apps at a lower cost.

## Supported games

| Game | Records |
|---|---|
| [Arknights](akigf-v1.0.md#3-arknights-arknights) | Operator headhunting, including legacy records |
| [Arknights: Endfield](akigf-v1.0.md#4-endfield-endfield) | Operator headhunting, Arsenal Issue and related gifts |

An app may support either game or both.

> [!IMPORTANT]
> For each game an app claims to support through AKIGF, it must provide **both import and export** of AKIGF files.
>
> The app’s interface must state that it supports AKIGF and include a link to [akigf.org](https://akigf.org/).

## Format at a glance

An AKIGF file is a JSON document. The `info` object describes the export. The `arknights` and `endfield` arrays contain accounts for the respective games. Each account stores its records in `list`.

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

Legacy *Arknights* records are stored separately in [`legacy_list`](akigf-v1.0.md#33-legacy-records-arknightslegacyevent). [Signed files](akigf-v1.0.md#23-signature-signature) include a top-level `signature` field.

[Field definitions](akigf-v1.0.md#2-file-structure) · [Complete example](../../examples/akigf-v1.0-example.json) · [JSON Schema](../../schema/akigf-v1.0.schema.json)

## Recommended practices

### Confirm accounts before importing

Showing the accounts, record counts and date ranges for each game helps users confirm what they are importing. One *Endfield* account can have several player profiles. We recommend displaying both the server and the in-game UID (`roleId`) for each profile.

### Identify duplicate records when merging

Within an account, the following primary keys can help identify duplicates.

| Records | Primary key |
|---|---|
| [Arknights · Headhunting](akigf-v1.0.md#32-headhunting-records-arknightsevent) | `gachaTs`, `pos` |
| [Arknights · Legacy records](akigf-v1.0.md#33-legacy-records-arknightslegacyevent) | `ts` |
| [Endfield · Known sequence number](akigf-v1.0.md#45-sequence-numbers-and-record-order) | `record_type`, `seqId` |

If an *Endfield* draw lacks a sequence number, it may be possible to [reconstruct it](akigf-v1.0.md#45-sequence-numbers-and-record-order) from the record type, the original batch’s final draw number and the draw’s position in that batch. In that case, set `seq_id_source` to `batch_end`. If the sequence number cannot be determined or the record type is unknown, set `seqId` to `unknown` and omit `seq_id_source`.

When merging files, we recommend keeping records with `seqId` set to `unknown` as separate entries in their original order unless you can confirm they are duplicates. For example, a single ten-pull can yield the same operator more than once. Matching timestamps, banners and operators alone cannot establish that two records refer to the same draw.

### Compare current and legacy Arknights records

The same pull may appear in both `list` and `legacy_list` with timestamps that differ by one or two seconds. Within an account, you can treat the records in `list` that share a `gachaTs` as one pull and compare it with the legacy records. The record with `pos` set to `0` corresponds to the first entry in `chars`, and the rest follow in order. If all the following conditions hold, you may treat them as the same pull and keep the records in `list`.

- `gachaTs`, truncated to whole seconds, differs from `ts` by no more than 2 seconds.
- The number of operators is the same, and the operator and star rating match for each draw.
- If the banner name is known in both sources, the names match.

Match pulls and legacy records one to one, giving preference to the pair closest in time. Similar timestamps alone cannot establish that the records are duplicates. If the times are close but another condition is unmet, or if a ten-pull is incomplete, we recommend keeping both sets of records for the user to confirm.

### How missing information affects interpretation

A file remains valid when optional fields are absent or `unknown` is used as specified in [Section 3.3](akigf-v1.0.md#33-legacy-records-arknightslegacyevent) or [Section 4.2](akigf-v1.0.md#42-common-fields-endfieldevent). Missing information may affect record matching and statistics.

| Condition | Effect |
|---|---|
| `seqId` is `unknown` | For records of the same type with the same timestamp, the array position determines their order. |
| `record_type` is `unknown` | It is unclear whether the record belongs to operator headhunting or Arsenal Issue. |
| `kind` is `unknown` or unrecognized | It is unclear whether the record counts as a draw. |
| An *Endfield* headhunting record lacks `isFree` | Free draws that do not count toward the guarantee cannot be identified. The count toward the guarantee may be too high. |
| An *Arknights* record lacks `category` or an *Endfield* headhunting record lacks `pool_type` | It is unclear which banners share a guarantee counter. |
| `pool` is `unknown` or omitted in a legacy *Arknights* record | The banner cannot be identified. The count toward the guarantee may be incorrect. |
| A record lacks `isNew` | It is unclear whether this was a first acquisition, so first acquisitions may be undercounted. |

### Confirm the scope of an export

For a partial export, listing the selected games, accounts and record counts lets users confirm [what the file will contain](akigf-v1.0.md#21-top-level-fields-akigf).

## Join the discussion

[Contribute to AKIGF](CONTRIBUTING.md) by proposing changes or sharing sample responses from the official APIs.

## Disclaimer

AKIGF is not affiliated with Hypergryph or GRYPHLINE. The names *Arknights* and *Arknights: Endfield* and the related game data belong to their respective rights holders.

## Licensing

- The specification and this README are licensed under [CC BY 4.0](../../LICENSE-DOCS).
- The JSON Schema, examples and code are licensed under the [MIT License](../../LICENSE).
