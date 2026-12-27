# File validation

Select an AKIGF file or paste its JSON below. Validation runs in your browser. The file stays on your device.

<script setup>
import CheckFile from '../../.vitepress/validator/CheckFile.vue'
</script>

<CheckFile />

This tool checks file structure, field values, primary keys and record order against the [AKIGF v1.0 draft](../../../docs/en/akigf-v1.0.md) and its [JSON Schema](../../../schema/akigf-v1.0.schema.json).

For `AKIGF-RSA-PSS-v1`, it also checks the format of the provider ID, public key fingerprint and signature value. This page does not verify signatures. Passing validation does not establish the origin of a file.

A field name or value that suggests the presence of credentials may prompt a reminder. These reminders do not affect the validation result. Before sharing a file, check that it contains no login or query credentials.
