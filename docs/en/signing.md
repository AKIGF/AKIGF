# Signing authorization and review (interim)

[简体中文](../zh/signing.md)

This policy applies to online services that wish to sign AKIGF files. Importing and exporting unsigned files and verifying signatures require no signing authorization. Services may apply for an app listing and for signing authorization separately.

## Applying for authorization

For a first application, use the [signing request form](https://github.com/AKIGF/AKIGF/issues/new?template=en-signing.yml). Provide the service name, official website, proposed provider ID, games and format versions you wish to sign for. Include the public key you plan to register and explain how you obtain and verify records.

To change a registration, discontinue signing or request a review, select the appropriate action on the same form and provide the registered provider ID. To replace or revoke a public key, you must also provide its fingerprint.

**Do not submit private keys, account credentials or players’ personal information.**

## Verifying control of the service

For an initial application or a new public key, the maintainers provide a verification file containing the request ID, purpose of the check, one-time code, validity period, provider ID, service domain and public key fingerprint. After checking these details, the applicant demonstrates control of the service and possession of the private key in two steps.

1. Publish the code at the specified location on the service’s official website or add a DNS TXT record for the domain as instructed by the maintainers.
2. Use the private key corresponding to the proposed public key to sign the original bytes of the verification file with [PS256](akigf-v1.0.md#62-signing-a-file). Omit the prefix used for AKIGF file signatures. Encode the signature as unpadded Base64url and post it as a reply to the original request.

The maintainers check the website or DNS record and verify the signature with the submitted public key. The code expires when verification is complete or the validity period ends, whichever comes first. If the domain, public key or requested action changes during the application, the maintainers must repeat the verification.

When a registered service requests a change, the maintainers must also confirm the applicant’s identity through the original registered channel. If the service has lost control of its domain or key, follow [Incident response and review](#incident-response-and-review) first.

## Verifying the origin of records

The review covers each game and format version in the application. Applicants must describe how they obtain records and produce signed files. The maintainers review the following aspects of that process.

- **Official records.** How does the service establish that the records came from an official API and belong to the stated game, account or player profile?
- **Imported records.** How does the service verify records uploaded by users or supplied by another app? Format validation alone cannot establish that the records came from an official API.
- **Merged records.** How does the service distinguish verified records from those it has yet to verify? A signature covers the entire file. The service must verify the origin of every record before signing.

The maintainers may ask the applicant to demonstrate how the service handles these cases. For example, a user may merge an older file with newly retrieved records. If the service cannot verify the origin of every record in the older file, the merged file is ineligible for signing. A service that re-signs a file must take responsibility for the contents it signs.

## Review and publication

After verifying a request, maintainers submit a pull request to update the [public key directory](../../website/en/keys.md) or link an app to a signing service. Include the issue number on a separate line in the pull request description, for example `Signing-Request: #123`.

At least two members of the Signing Reviewers team must independently approve these changes before the pull request can be merged. Applicants and anyone with a conflict of interest must recuse themselves. Each reviewer records their decision in the `Signing review` workflow on GitHub Actions. Changes to the application materials, the pull request description or the proposed changes require a new review.

The provider ID (`provider`) uniquely identifies a signing service. It stays the same when the service changes its URL or key and is never reassigned after the service closes. A matching name or URL alone cannot establish that an app belongs to the same service.

Applications, review decisions and changes are published in the corresponding issues and pull requests. Each decision must specify its effective date, the provider ID, the approved games and format versions, the relevant public key fingerprints, the outcome and the reasons for it.

## Signing status and public key status

The app list and public key directory display `Signed` automatically for each eligible format version. The label appears only when the service is authorized for that version and has at least one key available for signing. The review decision specifies which games the service may sign for under each version.

| Change | Effect on signing | Effect on existing files |
|---|---|---|
| Signing discontinued | The service voluntarily stops signing for some or all versions. The corresponding labels disappear. | Active public keys can still verify signatures. |
| Signing suspended | All signing labels disappear during review. | Unrevoked keys can still verify signatures. |
| Authorization withdrawn | All signing labels disappear. The service must apply again before it can resume signing. | Unrevoked keys can still verify signatures. |
| Key rotation | Once the new key is in use, the previous public key may remain available for verification only. | The previous public key can still verify signatures created with the corresponding private key. |
| Public key revoked | The service stops using the corresponding private key to sign files. If no other signing key remains available, the label disappears automatically. | All files signed with that private key fail signature verification. |

Registering a new key does not automatically restore authorization after a service stops signing, is suspended or loses its authorization. A public key retained for verification only still has status `active`. A revoked public key remains in the directory with status `revoked` and cannot be reactivated.

Successful verification establishes that the signature matches the file contents and the registered public key. A signature alone cannot establish when the file was signed or whether the service was authorized at that time.

## Incident response and review

If a signing service discovers that a private key has been exposed or is no longer under its control, it must immediately stop using that key and request revocation of the corresponding public key. A file’s export timestamp cannot establish that the file was signed before the public key was revoked.

If evidence suggests impersonation, unauthorized signing or key exposure, maintainers may request suspension of signing authorization and state their reasons. If a private key is confirmed to have been exposed, maintainers must immediately request revocation of the corresponding public key. These requests take priority and still require independent approval from two reviewers. A temporary service outage alone is insufficient grounds for revocation.

A signing service may dispute the decision by adding information to the original request or opening a separate review request. The service must obtain renewed approval before it can resume signing.
