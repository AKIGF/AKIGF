import { posix } from 'node:path'
import type { MarkdownRenderer } from 'vitepress'
import { addresses, alternateAnchors, checkReferences, compose, githubSlug, pages, routePath, websiteSource } from './pages'

/** 文档页仅有一行 @include，引入整个源文件。此处只保留该页所需的章节，见 pages.ts */
export function pickSections(md: MarkdownRenderer) {
  md.core.ruler.before('normalize', 'pick_sections', (state) => {
    const here = pages.get(routePath(state.env.relativePath ?? ''))
    if (here) state.src = compose(here.group, here.page, state.src)
    else if (state.env.relativePath) checkReferences(state.env.relativePath, state.src)
  })
  md.core.ruler.push('alternate_anchors', (state) => {
    const path = routePath(state.env.relativePath ?? '')
    if (!pages.has(path)) return
    const other = alternateAnchors(path)
    const headings = state.tokens.flatMap((token, i) => token.type === 'heading_open' ? [i] : [])
    if (headings.length !== other.length) return
    for (const [index, i] of headings.entries()) {
      const { slug, level } = other[index]
      const title = state.tokens[i + 1]
      if (state.tokens[i].tag !== 'h' + level || slug === githubSlug(title.content)) continue
      const anchor = new state.Token('html_inline', '', 0)
      anchor.content = `<span id="${slug}" aria-hidden="true" class="alternate-anchor"></span>`
      title.children?.unshift(anchor)
    }
  })
}

/**
 * 源文件中的链接均相对于仓库，在此换为网站上的地址：
 * 已收录的内容指向站内相应页面。示例公钥供直接下载。未收录的文件不得作为引用来源。
 * 网站自有的页面同样以仓库中的路径指向文档。章节改名之后构建即停止，不致留下失效的链接。
 */
export function repoLinks(md: MarkdownRenderer) {
  md.core.ruler.push('repo_links', (state) => {
    const included = pages.get(routePath(state.env.relativePath ?? ''))?.group.source
    const source = included ?? `website/${websiteSource(state.env.relativePath ?? '')}`
    const known = addresses(state.env.relativePath?.startsWith('en/'))
    for (const link of state.tokens.flatMap((block) => block.children ?? [])) {
      const href = link.type === 'link_open' && link.attrGet('href')
      // 标题自身的锚点须保持 `#…` 的形式，站内搜索据此划分章节
      if (!href || /^([a-z]+:|\/)/i.test(href) || link.attrGet('class') === 'header-anchor') continue
      const [path, hash] = decodeURIComponent(href).split('#')
      const file = path ? posix.join(posix.dirname(source), path) : source
      const full = hash ? `${file}#${hash}` : file
      // 网站自有页面之间的链接由 VitePress 处理
      if (!included && file.startsWith('website/')) continue
      if (known.has(file)) {
        const address = known.get(full)
        if (!address) throw new Error(`${source} 中的链接 ${full} 在网站上没有对应的章节`)
        link.attrSet('href', address)
      } else if (/^website\/(?:zh|en)\/(?:apps|keys)\.md$/.test(file)) {
        link.attrSet('href', '/' + routePath(file.slice('website/'.length, -3)))
      } else if (file === 'examples/keys/akigf-example.json') {
        link.attrSet('href', `/${full}`)
        link.attrSet('download', '')
      } else {
        throw new Error(`${source} 引用了网站未收录的文件 ${full}`)
      }
    }
  })
}

/** `> [!NOTE]` 等提示框的标题。VitePress 1.6 未提供此项设置，只能在此替换。 */
export function alertTitles(md: MarkdownRenderer, titles: Record<string, string>) {
  md.core.ruler.push('alert_titles', (state) => {
    if (state.env.relativePath?.startsWith('en/')) return
    for (const { type, meta } of state.tokens) {
      if (type === 'github_alert_open') meta.title = titles[meta.type] ?? meta.title
    }
  })
}

const gameOf = (title: string) =>
  /终末地|\bEndfield\b/.test(title) ? 'endfield' : /明日方舟|^(?:3|A\.\d+) Arknights\b/.test(title) ? 'arknights' : undefined

/** 标题中写明游戏的章节，连同其下的小节，以 `<div data-game>` 包裹，由样式表换为该游戏的主题色。 */
export function gameSections(md: MarkdownRenderer) {
  md.core.ruler.push('game_sections', (state) => {
    const tokens: typeof state.tokens = []
    const open: { level: number; game: string }[] = []
    const closeFrom = (level: number) => {
      while (open.length && open[open.length - 1].level >= level) {
        open.pop()
        tokens.push(new state.Token('game_close', 'div', -1))
      }
    }
    state.tokens.forEach((token, i) => {
      if (token.type === 'heading_open' && token.level === 0) {
        const level = Number(token.tag.slice(1))
        closeFrom(level)
        const game = gameOf(state.tokens[i + 1].content)
        if (game && open[open.length - 1]?.game !== game) {
          const div = new state.Token('game_open', 'div', 1)
          div.attrSet('data-game', game)
          tokens.push(div)
          open.push({ level, game })
        }
      }
      tokens.push(token)
    })
    closeFrom(0)
    state.tokens = tokens
  })
}
