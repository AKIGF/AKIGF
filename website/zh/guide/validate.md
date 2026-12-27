# 格式校验

选择 AKIGF 档案或粘贴 JSON 内容。校验在浏览器内完成，档案不会上传。

<script setup>
import CheckFile from '../../.vitepress/validator/CheckFile.vue'
</script>

<CheckFile />

本页依据 [AKIGF v1.0 草案](../../../docs/zh/akigf-v1.0.md)和 [JSON Schema](../../../schema/akigf-v1.0.schema.json) 检查档案结构、字段取值、主键和记录顺序。

若档案采用 `AKIGF-RSA-PSS-v1`，本页还会检查提供方 ID、公钥指纹和签名值的格式。校验不包括签名验证，无法据此确认档案来源。

字段名或内容与凭据相似时，页面可能提示核对。此类提示不影响校验结果。分享档案前，请确认其中没有登录或查询凭据。
