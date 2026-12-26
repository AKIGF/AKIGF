import { readFileSync } from 'node:fs'

/**
 * 网站的文档页。内容均取自仓库中的文件，此处仅规定各章节归入哪一页。
 * 每一页另须有一个仅含一行 @include 的 .md 文件。
 */
interface Page {
  file: string
  /** 目录中显示的名称 */
  text: string
  /** 以源文件的标题和第一节之前的文字开头 */
  intro?: boolean
  /** 章节的标题，或标题开头的编号。没有 intro 时，以第一节的标题为页面标题 */
  sections: string[]
  /** 列于页末的文件，以代码块显示，并附下载按钮。正文中指向这些文件的链接，均转至此处 */
  files?: { title: string; path: string }[]
}

interface Group {
  source: string
  base: string
  pages: Page[]
  /** 网站不单独收录的章节 */
  hidden?: string[]
  /** 网站不收录的文字 */
  omit?: RegExp[]
}

export const guide: Group = {
  source: 'docs/zh/README.md',
  base: 'guide/',
  pages: [
    { file: 'index', text: '介绍', intro: true, sections: ['支持的游戏', '参与讨论'] },
    { file: 'purpose', text: '初衷与目的', sections: ['初衷与目的'] },
    { file: 'format', text: '格式一览', sections: ['格式一览'] },
    { file: 'usage', text: '推荐实践', sections: ['推荐实践'] },
  ],
  // 声明位于首页末尾，文档的许可位于页脚
  hidden: ['声明', '许可'],
}

export const standard: Group = {
  source: 'docs/zh/akigf-v1.0.md',
  base: 'standards/akigf-v1.0/',
  pages: [
    { file: 'index', text: '基本信息', intro: true, sections: [] },
    { file: 'overview', text: '1 概述', sections: ['1'] },
    {
      file: 'structure',
      text: '2 文件结构',
      sections: ['2'],
      files: [
        { title: '完整示例', path: 'examples/akigf-v1.0-example.json' },
        { title: 'JSON Schema', path: 'schema/akigf-v1.0.schema.json' },
      ],
    },
    { file: 'arknights', text: '3 明日方舟', sections: ['3'] },
    { file: 'endfield', text: '4 终末地', sections: ['4'] },
    {
      file: 'extensions',
      text: '5 扩展',
      sections: ['5'],
      files: [{ title: '扩展示例', path: 'examples/akigf-v1.0-extension.json' }],
    },
    {
      file: 'signature',
      text: '6 签名',
      sections: ['6'],
      files: [{ title: '签名示例', path: 'examples/akigf-v1.0-signed-example.json' }],
    },
  ],
  // 首页已有独立声明。「基本信息」保留完整的许可和支持声明入口。
  omit: [/^> \[!IMPORTANT\]\n> AKIGF 是社区发起的开放标准.*\n/m],
}

export const appendix: Group = {
  source: 'docs/zh/appendix-a.md',
  base: standard.base,
  pages: [{
    file: 'values',
    text: '附录 A 官方接口与已知取值',
    intro: true,
    sections: ['A.1', 'A.2', 'A.3', 'A.4', 'A.5', 'A.6', 'A.7', 'A.8', 'A.9', 'A.10'],
  }],
}

export const contributing: Group = {
  source: 'docs/zh/CONTRIBUTING.md',
  base: 'contributing/',
  pages: [
    { file: 'index', text: '参与 AKIGF', intro: true, sections: ['反馈意见', '提交样本', '申请收录应用', '登记公钥'] },
    { file: 'standard', text: '修改标准', sections: ['修改标准'] },
  ],
  // 许可位于页脚
  hidden: ['许可'],
}

export const signing: Group = {
  source: 'docs/zh/signing.md',
  base: 'contributing/',
  pages: [{
    file: 'signing',
    text: '签发资格的审核与管理（暂行）',
    intro: true,
    sections: ['申请签发资格', '核实服务归属', '核实记录来源', '审核与公示', '签发状态与公钥状态', '异常处置与复核'],
  }],
}

// 两种语言共用页面划分、章节编号和下载文件。非编号章节按译稿中的标题选取。
const englishTitles: Record<string, string> = {
  '介绍': 'Introduction',
  '支持的游戏': 'Supported games',
  '参与讨论': 'Join the discussion',
  '初衷与目的': 'Why we developed AKIGF',
  '格式一览': 'Format at a glance',
  '推荐实践': 'Recommended practices',
  '声明': 'Disclaimer',
  '许可': 'Licensing',
  '基本信息': 'About this draft',
  '1 概述': '1 Overview',
  '2 文件结构': '2 File structure',
  '3 明日方舟': '3 Arknights',
  '4 终末地': '4 Endfield',
  '5 扩展': '5 Extensions',
  '6 签名': '6 Signatures',
  '完整示例': 'Complete example',
  '扩展示例': 'Extension example',
  '签名示例': 'Signed example',
  'JSON Schema': 'JSON Schema',
  '附录 A 官方接口与已知取值': 'Appendix A. Official APIs and known values',
  '参与 AKIGF': 'Contributing to AKIGF',
  '反馈意见': 'Feedback',
  '提交样本': 'Submitting samples',
  '申请收录应用': 'Listing an app',
  '登记公钥': 'Registering a public key',
  '修改标准': 'Proposing changes to the standard',
  '签发资格的审核与管理（暂行）': 'Signing authorization and review (interim)',
  '申请签发资格': 'Applying for authorization',
  '核实服务归属': 'Verifying control of the service',
  '核实记录来源': 'Verifying the origin of records',
  '审核与公示': 'Review and publication',
  '签发状态与公钥状态': 'Signing status and public key status',
  '异常处置与复核': 'Incident response and review',
}

function enTitle(title: string) {
  if (/^(?:A\.)?\d+$/.test(title)) return title
  if (!englishTitles[title]) throw new Error('章节缺少英文标题 ' + title)
  return englishTitles[title]
}

function translate(group: Group): Group {
  return {
    source: group.source.replace('docs/zh/', 'docs/en/'),
    base: 'en/' + group.base,
    pages: group.pages.map(page => ({
      ...page,
      text: enTitle(page.text),
      sections: page.sections.map(enTitle),
      files: page.files?.map(file => ({ ...file, title: enTitle(file.title) })),
    })),
    hidden: group.hidden?.map(enTitle),
    omit: group === standard ? [/^> \[!IMPORTANT\]\n> AKIGF is a community-led open standard.*\n/m] : undefined,
  }
}

const zh = { guide, standard, appendix, contributing, signing }
export const en = {
  guide: translate(guide),
  standard: translate(standard),
  appendix: translate(appendix),
  contributing: translate(contributing),
  signing: translate(signing),
}
const groups = [...Object.values(zh), ...Object.values(en)]

/** 与 GitHub 相同的标题锚点，使文档中已有的 `#11-适用范围` 等链接在网站上同样有效 */
export const githubSlug = (title: string) =>
  title.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-')

function headings(lines: string[]) {
  let code = false
  return lines.flatMap((text, line) => {
    if (/^\s*(```|~~~)/.test(text)) code = !code
    const match = code ? null : /^(#+) (.+)/.exec(text)
    return match ? [{ line, level: match[1].length, title: match[2] }] : []
  })
}

const matches = (title: string, name: string) => title === name || title.startsWith(`${name} `)

/** 从源文件中取出一页的内容，标题级别相应提升 */
export function compose({ source, omit = [] }: Group, { intro, sections, files = [] }: Page, text: string) {
  // 仓库中的双语切换链接由站点导航替代。
  const content = text.replace(/^\[(?:English|简体中文)\]\([^)]+\.md\)\n\n/m, '')
  const lines = omit.reduce((rest, part) => rest.replace(part, ''), content).split('\n')
  const all = headings(lines)
  const result = intro ? lines.slice(0, all[1].line) : []
  for (const name of sections) {
    const start = all.find((heading) => matches(heading.title, name))
    if (!start) throw new Error(`${source} 中未找到「${name}」一节，请更新 pages.ts`)
    const end = all.find(({ line, level }) => line > start.line && level <= start.level)?.line ?? lines.length
    const raise = start.level - (result.length ? 2 : 1)
    const inside = new Map(all.map((heading) => [heading.line, heading]))
    for (let i = start.line; i < end; i++) {
      const heading = inside.get(i)
      result.push(heading ? `${'#'.repeat(heading.level - raise)} ${heading.title}` : lines[i])
    }
  }
  // <<< 为 VitePress 的写法，将文件内容载入代码块
  const blocks = files.map(
    ({ title, path }) => `\n\n## ${title}\n\n<FileBlock path="${path}">\n\n<<< @/../${path}\n\n</FileBlock>\n`,
  )
  return result.join('\n') + blocks.join('')
}

const read = (source: string) => readFileSync(new URL(`../../${source}`, import.meta.url), 'utf-8')
const urlOf = ({ base }: Group, { file }: Page) => `/${base}${file === 'index' ? '' : file}`

// 中文页面沿用根路径。构建页面和编制搜索索引时，VitePress 分别传入路由路径和源文件路径。
export const routePath = (file: string) => file.replace(/^zh\//, '')
export const websiteSource = (file: string) => /^(zh|en)\//.test(file) ? file : 'zh/' + file

/** 网页文件 → 内容的来源 */
export const pages = new Map<string, { group: Group; page: Page }>(
  groups.flatMap((group) => group.pages.map((page) => [`${group.base}${page.file}.md`, { group, page }] as const)),
)

// 切换语言时 VitePress 保留原链接的片段。为译文中对应的标题提供相同的定位点。
export function alternateAnchors(relativePath: string) {
  const other = relativePath.startsWith('en/') ? relativePath.slice(3) : 'en/' + relativePath
  const target = pages.get(other)
  if (!target) return []
  const text = compose(target.group, target.page, read(target.group.source))
  return headings(text.split('\n')).map(({ title, level }) => ({ slug: githubSlug(title), level }))
}

/** 目录中的条目 */
export const items = (group: Group) => group.pages.map((page) => ({ text: page.text, link: urlOf(group, page) }))

/** 源文件、其中的标题，以及以代码块显示的文件在网站上的地址，例如 `docs/zh/akigf-v1.0.md#52-自定义内容` → `/standards/akigf-v1.0/extensions#52-自定义内容` */
export function addresses(english = false) {
  const result = new Map<string, string>()
  for (const group of Object.values(english ? en : zh)) {
    if (!group.pages.length) continue
    const text = read(group.source)
    result.set(group.source, urlOf(group, group.pages[0]))
    for (const page of group.pages) {
      const url = urlOf(group, page)
      for (const { level, title } of headings(compose(group, page, text).split('\n'))) {
        const slug = githubSlug(title)
        result.set(`${group.source}#${slug}`, level === 1 ? url : `${url}#${slug}`)
      }
      for (const { title, path } of page.files ?? []) result.set(path, `${url}#${githubSlug(title)}`)
    }
  }
  return result
}

/** 检查整份原稿，避免仅在网页上隐藏指向内部资料的引用。 */
export function checkReferences(source: string, text: string) {
  const internal = /(?:design-notes|formats)\.md|(?:convert|compare|validate)\.py|beta\.akigf\.org|(?:^|[/(\s`])(?:drafts|tests|tools|python|beta|examples\/(?:invalid|suspicious))\//i
  for (const [i, line] of text.split('\n').entries()) {
    if (internal.test(line)) throw new Error(`${source}:${i + 1} 引用了不公开的资料，请改用公开文档`)
  }
}

/** 源文件新增的章节既未归入页面，也未注明不收录时，停止构建；须略去的文字未找到时，同样停止 */
for (const { source, pages, hidden = [], omit = [] } of groups) {
  const text = read(source)
  checkReferences(source, text)
  const missing = omit.find((part) => !part.test(text))
  if (missing) throw new Error(`${source} 中未找到 ${missing}，请更新 pages.ts`)
  const names = [...pages.flatMap((page) => page.sections), ...hidden]
  for (const { level, title } of headings(text.split('\n'))) {
    if (level === 2 && !names.some((name) => matches(title, name)))
      throw new Error(`${source} 的「${title}」尚未归入任何页面，请更新 pages.ts`)
  }
}
