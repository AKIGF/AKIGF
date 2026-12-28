import { existsSync, readFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import appList from '../app-list.json'
import directory from '../providers.json'
import { checkApps, createDirectory, localize, type App, type Provider } from './directory'

// 预览资料不随站点分发。构建正式页面时不读取该文件，已有签发方时也不混用示例公钥。
type Preview = { providers: Provider[]; apps: App[] } & Record<'zh' | 'en', { appNotice: string; keyNotice: string }>
const previewFile = new URL('../../drafts/preview/directory.json', import.meta.url)
const preview: Preview | undefined =
  process.env.NODE_ENV !== 'production' && !directory.providers.length && existsSync(previewFile)
    ? JSON.parse(readFileSync(previewFile, 'utf8'))
    : undefined
const { markSigned, withApps, files } = createDirectory(preview?.providers ?? directory.providers)
checkApps(appList.apps)
const apps = markSigned([...appList.apps, ...(preview?.apps ?? [])])

/** 应用页和公钥目录使用同一份列表 */
export function listings(page: string) {
  const lang = page.startsWith('en/') ? 'en' : 'zh'
  const list = localize(apps, lang)
  return { list, providers: withApps(list), ...preview?.[lang] }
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
