import { existsSync, readFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import directory from '../providers.json'
import { createDirectory, type App, type Provider } from './directory'

// 预览资料不随站点分发。构建正式页面时不读取该文件，已有签发方时也不混用示例公钥。
type Preview = { providers: Provider[] } & Record<'zh' | 'en', { apps: App[]; appNotice: string; keyNotice: string }>
const previewFile = new URL('../../drafts/preview/directory.json', import.meta.url)
const preview: Preview | undefined =
  process.env.NODE_ENV !== 'production' && !directory.providers.length && existsSync(previewFile)
    ? JSON.parse(readFileSync(previewFile, 'utf8'))
    : undefined
const { markSigned, withApps, files } = createDirectory(preview?.providers ?? directory.providers)
export { markSigned, withApps }

export function listings(apps: App[], file: string) {
  const sample = preview?.[file.startsWith('en/') ? 'en' : 'zh']
  if (!sample) return { list: apps }
  return { list: [...apps, ...sample.apps], appNotice: sample.appNotice, keyNotice: sample.keyNotice }
}

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`

export const keyFiles: Plugin = {
  name: 'key-files',
  // 本地编辑时
  configureServer({ middlewares }) {
    if (preview) {
      for (const icon of ['cabinet.svg', 'journal.svg']) {
        const svg = readFileSync(new URL('icons/' + icon, previewFile))
        middlewares.use('/icons/' + icon, (_request, response) => {
          response.setHeader('Content-Type', 'image/svg+xml')
          response.end(svg)
        })
      }
    }
    middlewares.use((request, response, next) => {
      const path = request.url!.slice(1).split('?')[0]
      if (path !== 'v1/providers.json' && !path.startsWith('v1/providers/')) return next()
      const file = files.get(path)
      response.setHeader('Access-Control-Allow-Origin', '*')
      response.setHeader('Cache-Control', 'no-store')
      if (!file) {
        response.statusCode = 404
        response.end()
        return
      }
      response.setHeader('Content-Type', 'application/json')
      response.end(json(file))
    })
  },
  // 构建时
  generateBundle() {
    if (preview) this.error('预览数据不得写入站点构建产物')
    for (const [fileName, content] of files) this.emitFile({ type: 'asset', fileName, source: json(content) })
  },
}
