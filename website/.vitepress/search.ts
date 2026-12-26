import { readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import MiniSearch from 'minisearch'
import { normalizePath, type Plugin } from 'vite'
import { createMarkdownRenderer, resolvePages, type DefaultTheme, type MarkdownRenderer, type SiteConfig } from 'vitepress'
import { pages, routePath, websiteSource } from './pages'

// 搜索字段名时只显示相关章节，排除页面末尾供下载的完整示例和 JSON Schema。
export function renderForSearch(src: string, env: object, md: Pick<MarkdownRenderer, 'render'>) {
  return md.render(src, env).replace(/<FileBlock.*?<\/FileBlock>/gs, '')
}

const prefix = '/@localSearchIndex'
type Section = { id: string; title: string; titles: string[]; text: string }

// 预览与 VitePress 1.6 的本地搜索一致，以各级标题的锚点为索引项。
function sections(url: string, html: string) {
  const result: Section[] = []
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>(.*?)<a[^>]* href="#([^"]+)"[^>]*>.*?<\/a><\/h\1>/gi)]
  const plain = (s: string) => s.replace(/<[^>]*>/g, '')
  const parents: string[] = []
  for (const [i, match] of headings.entries()) {
    const [, level, heading, anchor] = match
    const title = plain(heading).trim()
    const content = html.slice(match.index! + match[0].length, headings[i + 1]?.index)
    if (!title || !content) continue
    parents.length = Number(level) - 1
    result.push({ id: url + '#' + anchor, title, titles: parents.filter(Boolean), text: plain(content) })
    parents.push(title)
  }
  return result
}

const language = (page: string) => (page.startsWith('en/') ? 'en' : 'root')

/** VitePress 1.6 的本地搜索不会按 @include 原稿更新各章节。只在开发预览中替换改动过的语言索引。 */
export function liveSearch(): Plugin {
  const sources = new Map<string, string[]>()
  const cache = new Map<string, Section[]>()
  const changed = new Set<string>()
  let files: string[] | undefined
  let build: ((locale: string) => Promise<string>) | undefined

  return {
    name: 'akigf-live-search',
    apply: 'serve',
    async configureServer(server) {
      const { vitepress: site } = server.config as typeof server.config & { vitepress: SiteConfig<DefaultTheme.Config> }
      const { srcDir, markdown, logger } = site
      const search = site.site.themeConfig.search
      if (search?.provider !== 'local') return
      const miniSearch = search.options?.miniSearch
      const md = await createMarkdownRenderer(srcDir, markdown, site.site.base, logger)

      // 即使尚未打开对应网页，也要监听原稿。只登记 pages.ts 收录的文档。
      files = site.pages
      for (const [route, { group }] of pages) {
        const file = normalizePath(resolve(srcDir, '..', group.source))
        if (!sources.has(file)) sources.set(file, [])
        sources.get(file)!.push(websiteSource(route))
      }
      server.watcher.add([...sources.keys()])

      build = async (locale) => {
        files ??= (await resolvePages(srcDir, site.userConfig, logger)).pages
        const index = new MiniSearch<Section>({
          fields: ['title', 'titles', 'text'],
          storeFields: ['title', 'titles'],
          ...miniSearch?.options,
        })
        // 重用未改动页面的章节。按原页面顺序重建，删除或改名的标题不会留在结果中。
        for (const relativePath of files) {
          if (language(relativePath) !== locale) continue
          let entries = cache.get(relativePath)
          if (!entries) {
            const route = routePath(relativePath)
            const path = resolve(srcDir, relativePath)
            const source = pages.get(route)?.group.source
            const raw = readFileSync(path, 'utf8')
            const src = source
              ? raw.replace(/<!--\s*@include:.*?-->/, () => readFileSync(resolve(srcDir, '..', source), 'utf8'))
              : raw
            const url = site.site.base + route.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
            entries = sections(url, renderForSearch(src, { path, relativePath, cleanUrls: true }, md))
            cache.set(relativePath, entries)
          }
          index.addAll(entries)
        }
        return JSON.stringify(index)
      }
    },
    hotUpdate({ file, modules, type, server }) {
      if (!build || this.environment.name !== 'client' || !file.endsWith('.md')) return
      const path = normalizePath(relative(server.config.root, file))
      const affected = sources.get(file) ?? (/^(zh|en)\//.test(path) ? [path] : [])
      if (!affected.length) return
      if (type !== 'update') files = undefined
      for (const page of affected) cache.delete(page)
      const id = prefix + language(affected[0])
      changed.add(id)
      const graph = this.environment.moduleGraph
      const mod = graph.getModuleById(id)
      if (!mod) return
      // 单独请求过索引但尚未载入搜索框时，清除缓存即可，避免触发整页刷新。
      if (graph.getModuleById(prefix)?.importers.size) return [...modules, mod]
      graph.invalidateModule(mod)
    },
    resolveId(id) {
      // 搜索组件的 hot.accept 使用带前导斜杠的模块名。
      if (id === prefix && build) return id
    },
    async load(id) {
      if (!build) return
      if (id === prefix) {
        // 搜索框重新打开时仍使用首次导入的对象。各次更新共用最新的语言加载函数。
        return `
          const loaders = import.meta.hot?.data ?? {}
          loaders.root = () => import('@localSearchIndexroot')
          loaders.en = () => import('@localSearchIndexen')
          export default { root: () => loaders.root(), en: () => loaders.en() }
        `
      }
      if (changed.has(id)) return 'export default ' + JSON.stringify(await build(id.slice(prefix.length)))
    },
  }
}
