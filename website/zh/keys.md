---
layout: page
sidebar: false
title: AKIGF 公钥目录

signing: { active: 可签发, stopped: 已停止签发, suspended: 已暂停签发, withdrawn: 已取消签发资格, unavailable: 暂无可用于签发的密钥 }
status: { active: 有效, verifyOnly: 仅供验签, revoked: 已撤销 }
copy: 复制
empty: 暂未登记公钥。
---

<Keys>

# AKIGF 公钥目录

本目录由 AKIGF 维护，列出各服务的签发状态及已登记的公钥。仅验证签名的应用无须登记。

可[下载完整目录](/v1/providers.json){download}。[验证签名](../../docs/zh/akigf-v1.0.md#63-验证步骤)时，请根据档案中的提供方 ID 和公钥指纹查询公钥及其当前状态。

`GET https://akigf.org/v1/providers/{signature.provider}/keys/{signature.kid}.json`

服务停止签发后，仍可使用有效公钥验证既有档案。公钥一经撤销，使用对应私钥签发的档案均不再通过签名验证。详见[签发资格的审核与管理（暂行）](../../docs/zh/signing.md)。

<Join link="https://github.com/AKIGF/AKIGF/issues/new?template=signing.yml">申请签发资格或变更登记信息</Join>

</Keys>
