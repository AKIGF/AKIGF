# File validation

Select an AKIGF file or paste its JSON below. Validation runs in your browser. The file stays on your device.

<script setup>
import CheckFile from '../../.vitepress/validator/CheckFile.vue'
</script>

<CheckFile />

This tool checks file structure, field values, primary keys and record order against the [AKIGF v1.0 draft](../../../docs/en/akigf-v1.0.md) and its [JSON Schema](../../../schema/akigf-v1.0.schema.json). It does not verify signatures or establish where the records came from.

A field name that suggests the presence of credentials may prompt a reminder. These reminders do not affect the validation result. Before sharing a file, check that it contains no [login or query credentials](../../../docs/en/akigf-v1.0.md#2-file-structure).
