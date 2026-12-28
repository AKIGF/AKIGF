# Contributing to AKIGF

[简体中文](../zh/CONTRIBUTING.md)

The AKIGF v1.0 draft is open for public comment. We welcome proposals, sample responses from the official APIs and requests to list apps that support AKIGF.

## Feedback

For questions about the wording of the standard, use the [standard feedback form](https://github.com/AKIGF/AKIGF/issues/new?template=en-feedback.yml) and include the section number. For other topics, join the [discussion](https://github.com/AKIGF/.github/discussions). You can submit a pull request directly to correct wording or examples.

## Proposing changes to the standard

### Describe the problem

Identify the game, section and fields involved. Explain how readers might interpret the text differently. Include a short JSON example if it helps illustrate the problem.

### Propose a revision

Refer to the [specification](akigf-v1.0.md) and the [JSON Schema](../../schema/akigf-v1.0.schema.json). Explain what would change and how the revision would affect existing files.

### Versioning

Each [format version](akigf-v1.0.md#22-export-metadata-info) has its own JSON Schema. Once that version is formally released, its schema remains unchanged.

| Change | Format version |
|---|---|
| A backward-compatible change, such as adding an optional field or bringing another game into the standard | Increment the minor version |
| An incompatible change, such as adding a required field or changing the name, type or meaning of an existing field | Increment the major version |
| Including new banners, fields or values, or records from a game outside the scope of the standard, under [Section 5.1](akigf-v1.0.md#51-new-game-content) | No change |
| Adding or removing a [signature](akigf-v1.0.md#6-signatures) or changing the signature scheme | No change |

When a new game field is added to the standard, the major version must increase if its definition is incompatible with existing types or values.

## Submitting samples

If an official API returns a field or value missing from [Appendix A](appendix-a.md), you can use the [sample submission form](https://github.com/AKIGF/AKIGF/issues/new?template=en-sample.yml).

## Listing an app

Submit a pull request with the app’s name, link, a short description, supported games and format versions. You can also include an icon. The [Chinese](../../website/zh/apps.md) and [English](../../website/en/apps.md) pages share a single app list, stored in [`website/app-list.json`](https://github.com/AKIGF/AKIGF/blob/main/website/app-list.json).

Before listing an app, maintainers check its details in both languages and verify that the app can import and export files for each listed game. They also check the in-app statement and website link described in [Declaring support](akigf-v1.0.md#13-declaring-support).

An app can be listed without signing authorization. Once [reviewers](signing.md#review-and-publication) confirm the app’s relationship with a signing service, the app list automatically displays `Signed` for each format version the service can currently sign.

## Registering a public key

For information on applying for signing authorization, updating a registration or revoking a public key, see [Signing authorization and review (interim)](signing.md). Signature verification is optional.

## Licensing

Documentation contributions are licensed under [CC BY 4.0](../../LICENSE-DOCS). The JSON Schema, examples and code are licensed under the [MIT License](../../LICENSE).
