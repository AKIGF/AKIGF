// 域名和跳转规则由 Cloudflare 管理，工作流只发布静态资源版本。
export default {
  worker: {
    name: 'akigf',
    compatibilityDate: '2026-12-23',
    assets: { notFoundHandling: '404-page' },
    workersDev: false,
    previewUrls: false,
  },
}
