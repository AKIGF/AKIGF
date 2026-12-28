import { createHash, createPublicKey } from 'node:crypto'

/** 资格及获准签发的版本由维护者审核，Signed 只在生成页面和目录时添加。 */
export interface Provider {
  provider: string
  name: string
  link: string
  signing: 'active' | 'stopped' | 'suspended' | 'withdrawn'
  formats: string[]
  keys: RegisteredKey[]
}

interface RegisteredKey {
  provider: string
  kid: string
  alg: string
  status: 'active' | 'revoked'
  public_key: string
  /** 换钥后保留原公钥，供旧档案验签。单个公钥的查询结果不含此项。 */
  verify_only?: boolean
}

type Lang = 'zh' | 'en'
type Text = Record<Lang, string>

/** 应用资料，中英文页面共用。名称在两种语言中相同时只写一次 */
export interface App {
  name: string | Text
  about: Text
  formats: string[]
  games: string[]
  link: string
  icon?: string
  provider?: string
}

const nameIn = ({ name }: App, lang: Lang) => typeof name === 'string' ? name : name?.[lang]

/** 按页面的语言取用名称和简介 */
export function localize(apps: App[], lang: Lang) {
  return apps.map((app) => ({ ...app, name: nameIn(app, lang), about: app.about[lang] }))
}

function check(right: boolean, problem: string, file = 'website/providers.json'): asserts right {
  if (!right) throw new Error(`${file}：${problem}`)
}

const nonBlank = (value: unknown) => typeof value === 'string' && !!value.trim()
const bilingual = (value: Text | string) => typeof value === 'object' && nonBlank(value?.zh) && nonBlank(value?.en)
const isFormat = (value: unknown) => typeof value === 'string' && /^AKIGF v\d+\.\d+$/.test(value)

function isLink(link: unknown) {
  const url = typeof link === 'string' && URL.canParse(link) && new URL(link)
  return !!url && ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
}

export function checkApps(apps: App[]) {
  for (const [i, app] of apps.entries()) {
    const { name, about, formats, games, link } = app ?? {}
    const field = (right: boolean, problem: string) =>
      check(right, `第 ${i + 1} 个应用的 ${problem}`, 'website/app-list.json')
    field(nonBlank(name) || bilingual(name), 'name 应填写应用名称。中英文名称不同时，以 zh 和 en 分别填写')
    field(bilingual(about), 'about 应以 zh 和 en 分别填写中文和英文简介')
    field(Array.isArray(formats) && formats.length > 0 && formats.every(isFormat),
      'formats 应填写支持的格式版本，如 AKIGF v1.0。Signed 由网站自动标注')
    field(Array.isArray(games) && games.length > 0 && games.every((game) => ['arknights', 'endfield'].includes(game)),
      'games 应填写 arknights 或 endfield')
    field(isLink(link), 'link 应为应用官网或代码仓库的地址')
  }
}

const unique = (list: string[]) => new Set(list).size === list.length
const canSign = (key: RegisteredKey) => key.status === 'active' && !key.verify_only
// 单钥响应严格沿用标准第 6.3 节的字段，验签不依赖当前签发资格。
const keyFile = ({ provider, kid, alg, status, public_key }: RegisteredKey) => ({ provider, kid, alg, status, public_key })

function signingState({ signing, formats, keys }: Provider) {
  if (signing !== 'active') return signing
  if (!formats.length) return 'stopped'
  return keys.some(canSign) ? 'active' : 'unavailable'
}

function checkKey(key: RegisteredKey, provider: string) {
  const where = `「${provider}」的公钥 ${key.kid}：`
  const fields = ['provider', 'kid', 'alg', 'status', 'public_key', 'verify_only']
  check(Object.keys(key).every((field) => fields.includes(field)), `${where}含有未定义的字段`)
  check(key.provider === provider, `${where}provider 应为 ${provider}`)
  check(key.alg === 'PS256', `${where}alg 应为 PS256`)
  check(['active', 'revoked'].includes(key.status), `${where}status 应为 active 或 revoked`)
  check(key.verify_only === undefined || typeof key.verify_only === 'boolean', `${where}verify_only 应为布尔值`)
  const der = rsa(key.public_key)
  check(der !== undefined, `${where}public_key 应为 2048、3072 或 4096 位的 RSA 公钥，以不带填充的 Base64url 编码`)
  check(createHash('sha256').update(der).digest('base64url') === key.kid, `${where}kid 与 public_key 的指纹不符`)
}

function rsa(text: string) {
  try {
    const key = createPublicKey({ key: Buffer.from(text, 'base64url'), format: 'der', type: 'spki' })
    const der = key.export({ format: 'der', type: 'spki' })
    const size = key.asymmetricKeyType === 'rsa' ? key.asymmetricKeyDetails!.modulusLength! : 0
    if ([2048, 3072, 4096].includes(size) && der.toString('base64url') === text) return der
  } catch {}
}

function checkEntry(entry: Provider) {
  const { provider, link, name, signing, formats, keys } = entry
  const fields = ['provider', 'link', 'name', 'signing', 'formats', 'keys']
  check(Object.keys(entry).every((field) => fields.includes(field)), '签发方条目中含有未定义的字段')
  check(typeof provider === 'string' && /^[a-z0-9]([a-z0-9-]{0,62}[a-z0-9])?$/.test(provider),
    `「${provider}」应为 1 至 64 个小写英文字母、数字或连字符，首尾应为字母或数字`)
  check(isLink(link), `「${provider}」的 link 应为官网地址`)
  check(nonBlank(name), `「${provider}」缺少服务名称 name`)
  check(['active', 'stopped', 'suspended', 'withdrawn'].includes(signing), `「${provider}」的 signing 未注明有效的签发状态`)
  check(Array.isArray(formats) && formats.every(isFormat),
    `「${provider}」的 formats 应填写获准签发的格式版本，如 AKIGF v1.0。Signed 由网站自动标注`)
  check(unique(formats), `「${provider}」的 formats 含有重复版本`)
  check(Array.isArray(keys) && keys.length > 0, `「${provider}」缺少公钥`)
  for (const key of keys) checkKey(key, provider)
}

/** 同一份状态用于应用列表、目录页面和下载文件。停止签发不改变验签状态。 */
export function createDirectory(entries: Provider[]) {
  for (const entry of entries) checkEntry(entry)
  check(unique(entries.map(({ provider }) => provider)), 'provider 重复出现')
  check(unique(entries.flatMap(({ keys }) => keys.map(({ kid }) => kid))), '同一公钥重复出现')

  const providers = entries.map((entry) => {
    const { provider, link, name, formats, keys } = entry
    const signing = signingState(entry)
    return {
      provider, name, link, signing,
      formats: signing === 'active' ? formats.map((version) => `${version} Signed`) : [],
      keys: keys.map((key) => ({ ...key })),
    }
  })
  const byId = new Map(providers.map((entry) => [entry.provider, entry]))

  /** 应用网址只用于展示。更换网址或复用域名均不转移签发资格。 */
  function markSigned(apps: App[]): App[] {
    const bound = new Set<string>()
    return apps.map((app) => {
      const where = `website/app-list.json 中「${nameIn(app, 'zh')}」`
      if (app.formats.some((value) => /signed/i.test(value))) throw new Error(`${where}不得手填 Signed`)
      if (app.provider === undefined) return app
      const entry = byId.get(app.provider)
      if (!entry) throw new Error(`${where}的提供方 ID 未登记`)
      if (bound.has(app.provider)) throw new Error(`website/app-list.json 中「${app.provider}」对应多个应用`)
      bound.add(app.provider)
      const formats = app.formats.map((version) => entry.formats.includes(`${version} Signed`) ? `${version} Signed` : version)
      return { ...app, formats }
    })
  }

  /** 签发服务可以单独登记。未收录应用时，显示目录登记的服务名称。 */
  function withApps(apps: ReturnType<typeof localize>) {
    const localized = new Map(apps.filter((app) => app.provider).map((app) => [app.provider, app]))
    return providers.map((entry) => {
      const match = localized.get(entry.provider)
      const app = { name: match?.name ?? entry.name, icon: match?.icon, link: entry.link }
      const keys = entry.keys.map((key) => {
        const onlyVerify = key.status === 'active' && (key.verify_only || entry.signing !== 'active')
        return { label: onlyVerify ? 'verifyOnly' : key.status, key: keyFile(key) }
      })
      return { ...entry, app, keys }
    })
  }

  const files = new Map<string, unknown>([['v1/providers.json', { providers }]])
  for (const { provider, keys } of providers) {
    for (const key of keys) {
      files.set(`v1/providers/${provider}/keys/${key.kid}.json`, keyFile(key))
    }
  }
  return { providers, markSigned, withApps, files }
}
