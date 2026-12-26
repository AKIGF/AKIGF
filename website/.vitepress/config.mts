import { fileURLToPath } from 'node:url'
import { createContentLoader, defineConfigWithTheme, type DefaultTheme } from 'vitepress'
import { alertTitles, gameSections, pickSections, repoLinks } from './markdown'
import { appendix, contributing, en, githubSlug, guide, items, pages, routePath, signing, standard, websiteSource } from './pages'
import { keyFiles, listings, markSigned, withApps } from './providers'
import { contributors } from './contributors'
import { preview } from './preview'
import { liveSearch, renderForSearch } from './search'

const org = 'https://github.com/AKIGF'
const repo = `${org}/AKIGF`

// 页脚。署名与 LICENSE 一致，许可仅列文档部分
const copyright = '© 2026 AKIGF contributors'
const license = (deed: string) => `<a href="${deed}" target="_blank" rel="license noreferrer">CC BY 4.0</a>`

export default defineConfigWithTheme<DefaultTheme.Config & { legal?: string[]; waiting?: string }>({
  title: 'AKIGF',
  description: '《明日方舟》和《明日方舟：终末地》的寻访与申领记录交换标准',
  cleanUrls: true,
  rewrites: routePath,
  // 逐页处理，使搜索索引的顺序固定。内容未变时，重新构建所得的文件即完全相同
  buildConcurrency: 1,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    // 在页面显示之前确定动效的多少：访问者的选择优先，其次为系统设置。见 theme/motion.ts
    [
      'script',
      {},
      `{
        let motion
        try { motion = localStorage.getItem('akigf-motion') } catch {}
        document.documentElement.dataset.motion = motion ?? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'less' : 'on')
      }`,
    ],
  ],

  vite: {
    plugins: [keyFiles, preview, liveSearch()],
    // 以 theme/SearchBox.vue 替换搜索框，在 VitePress 的组件之外包裹一层
    resolve: {
      alias: [
        { find: './VPLocalSearchBox.vue', replacement: fileURLToPath(new URL('./theme/SearchBox.vue', import.meta.url)) },
      ],
    },
    css: {
      postcss: {
        plugins: [
          {
            // 系统要求减少动态效果时，VitePress 会停用全部动画，淡入和变色也不例外。
            // 本站改由 theme/motion.css 决定，仅在脚本未运行时沿用 VitePress 的处理
            postcssPlugin: 'less-motion',
            Once(root) {
              root.walkAtRules('media', (media) => {
                if (!media.params.includes('prefers-reduced-motion')) return
                media.walkRules((rule) => {
                  rule.selectors = rule.selectors.map((selector) => `html:not([data-motion]) ${selector}`)
                })
              })
            },
          },
        ],
      },
    },
  },

  markdown: {
    // 中文页面重写了路径，预览时按源路径清理缓存会漏掉 @include 引入的更新。
    cache: false,
    theme: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
    anchor: { slugify: githubSlug },
    config(md) {
      pickSections(md)
      repoLinks(md)
      alertTitles(md, { note: '说明', tip: '提示', important: '重要', warning: '注意', caution: '警告' })
      gameSections(md)
    },
  },

  async transformPageData(page) {
    // 「在 GitHub 上编辑此页」须打开源文件，而非仅含一行 @include 的页面
    page.filePath = pages.get(page.relativePath)?.group.source ?? `website/${page.filePath}`
    if (!page.isNotFound && page.frontmatter.layout !== 'page') {
      const names = contributors(page.filePath)
      if (names.length) page.frontmatter.contributors = names
    }

    const { apps } = page.frontmatter
    if (apps) {
      const { list, appNotice } = listings(apps.list, page.relativePath)
      return { frontmatter: { ...page.frontmatter, apps: { ...apps, notice: appNotice, list: markSigned(list, page.filePath) } } }
    }

    // 已收录的签发方使用同一语言的应用名称和图标
    if (page.relativePath.endsWith('keys.md')) {
      const file = websiteSource(page.relativePath).replace('keys.md', 'apps.md')
      const [{ frontmatter }] = await createContentLoader(file).load()
      const { list, keyNotice } = listings(frontmatter.apps.list, file)
      return { frontmatter: { ...page.frontmatter, notice: keyNotice, providers: withApps(list, `website/${file}`) } }
    }
  },

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      themeConfig: {
        nav: [
          { text: '首页', link: '/' },
          { text: '应用', link: '/apps', activeMatch: '^/(apps|keys)$' },
          { text: '指南', link: '/guide/', activeMatch: '^/guide/' },
          { text: '标准', link: '/standards/akigf-v1.0/', activeMatch: '^/standards/' },
          { text: '参与', link: '/contributing/', activeMatch: '^/contributing/' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '指南',
              items: [
                ...items(guide),
                { text: '格式校验', link: '/guide/validate' },
                { text: '鸣谢', link: '/guide/credits' },
              ],
            },
          ],
          '/standards/': [
            { text: 'AKIGF v1.0 草案', items: items(standard) },
            ...(appendix.pages.length ? [{ text: '参考资料', items: items(appendix) }] : []),
          ],
          '/contributing/': [{ text: '参与', items: [...items(contributing), ...items(signing)] }],
        },
        legal: [copyright, `文档采用 ${license('https://creativecommons.org/licenses/by/4.0/deed.zh-hans')} 许可`],
        editLink: { pattern: `${repo}/edit/main/:path`, text: '在 GitHub 上编辑此页' },
        outline: { level: [2, 3], label: '本页目录' },
        docFooter: { prev: '上一页', next: '下一页' },
        notFound: {
          title: '未找到页面',
          quote: '请检查页面地址，或返回首页查阅目录。',
          linkText: '返回首页',
        },
        waiting: '正在加载页面……',
        darkModeSwitchLabel: '外观',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        sidebarMenuLabel: '目录',
        returnToTopLabel: '返回顶部',
        langMenuLabel: '切换语言',
        skipToContentLabel: '跳转至正文',
      },
    },
    en: {
      label: 'English',
      lang: 'en',
      description: 'An open standard for exchanging headhunting and Arsenal Issue records from Arknights and Arknights: Endfield',
      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          { text: 'Apps', link: '/en/apps', activeMatch: '^/en/(apps|keys)$' },
          { text: 'Guide', link: '/en/guide/', activeMatch: '^/en/guide/' },
          { text: 'Standard', link: '/en/standards/akigf-v1.0/', activeMatch: '^/en/standards/' },
          { text: 'Contributing', link: '/en/contributing/', activeMatch: '^/en/contributing/' },
        ],
        sidebar: {
          '/en/guide/': [{
            text: 'Guide',
            items: [
              ...items(en.guide),
              { text: 'File validation', link: '/en/guide/validate' },
              { text: 'Acknowledgments', link: '/en/guide/credits' },
            ],
          }],
          '/en/standards/': [
            { text: 'AKIGF v1.0 draft', items: items(en.standard) },
            ...(en.appendix.pages.length ? [{ text: 'Reference', items: items(en.appendix) }] : []),
          ],
          '/en/contributing/': [{ text: 'Contributing', items: [...items(en.contributing), ...items(en.signing)] }],
        },
        editLink: { pattern: `${repo}/edit/main/:path`, text: 'Edit this page on GitHub' },
        outline: { level: [2, 3], label: 'On this page' },
        notFound: {
          title: 'Page not found',
          quote: 'The address may be wrong, or the page may have moved.',
          linkText: 'Back to home',
        },
        waiting: 'Loading page...',
        legal: [copyright, `Documentation licensed under ${license('https://creativecommons.org/licenses/by/4.0/')}`],
      },
    },
  },

  themeConfig: {
    siteTitle: false,
    socialLinks: [{ icon: 'github', link: org }],
    i18nRouting: true,
    search: {
      provider: 'local',
      options: {
        _render: renderForSearch,
        miniSearch: {
          // 中文没有空格，按相邻的两至三个字建立索引；搜索时将词拆为互不重叠的两至三个字，全部出现方为匹配。
          // 这两个函数将原样送至浏览器运行，不得引用外部变量
          options: {
            tokenize: (text) =>
              (text.match(/\p{Script=Han}+|[^\s\p{P}\p{S}\p{Script=Han}]+/gu) ?? []).flatMap((word) =>
                /\p{Script=Han}/u.test(word)
                  ? [...word].flatMap((_, i) => [word.slice(i, i + 2), ...(i + 3 <= word.length ? [word.slice(i, i + 3)] : [])])
                  : [word],
              ),
          },
          searchOptions: {
            combineWith: 'AND',
            fuzzy: false,
            tokenize: (text) =>
              (text.match(/\p{Script=Han}+|[^\s\p{P}\p{S}\p{Script=Han}]+/gu) ?? []).flatMap((word) =>
                /\p{Script=Han}/u.test(word) ? (word.match(/.{2}(?=.{2})|.{1,3}/gu) ?? []) : [word],
              ),
          },
        },
        locales: {
          root: {
            translations: {
              button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
              modal: {
                displayDetails: '显示详情',
                resetButtonTitle: '清空',
                backButtonTitle: '关闭',
                noResultsText: '未找到相关内容',
                footer: { selectText: '打开', navigateText: '切换', closeText: '关闭' },
              },
            },
          },
        },
      },
    },
  },
})
