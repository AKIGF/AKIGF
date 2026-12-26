---
layout: page
sidebar: false
title: AKIGF public key directory

signing: { active: Authorized to sign, stopped: Signing discontinued, suspended: Signing suspended, withdrawn: Authorization withdrawn, unavailable: No signing key available }
status: { active: Active, verifyOnly: Verification only, revoked: Revoked }
copy: Copy
empty: No public keys are registered yet.
---

<Keys>

# AKIGF public key directory

AKIGF maintains this directory of signing services, their current status and their registered public keys. Apps that only verify signatures do not need to register.

[Download the full directory](/v1/providers.json){download}. To verify a signature, use the provider ID and fingerprint in the file to look up the public key and its current status. See [Section 6.3 of the standard](../../docs/en/akigf-v1.0.md#63-verifying-a-signature).

`GET https://akigf.org/v1/providers/{signature.provider}/keys/{signature.kid}.json`

When a service stops signing, its active public keys can still verify previously signed files. Once a public key is revoked, all files signed with the corresponding private key fail signature verification. See the [interim signing policy](../../docs/en/signing.md).

<Join link="https://github.com/AKIGF/AKIGF/issues/new?template=en-signing.yml">Apply for signing authorization or request a change</Join>

</Keys>
