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

export interface App {
  name: string
  formats: string[]
  provider?: string
  icon?: string
  link?: string
}

function check(right: boolean, problem: string): asserts right {
  if (!right) throw new Error(`website/providers.json：${problem}`)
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
  const url = typeof link === 'string' && URL.canParse(link) && new URL(link)
  check(!!url && ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password, `「${provider}」的 link 应为官网地址`)
  check(typeof name === 'string' && !!name.trim(), `「${provider}」缺少服务名称 name`)
  check(['active', 'stopped', 'suspended', 'withdrawn'].includes(signing), `「${provider}」的 signing 未注明有效的签发状态`)
  check(Array.isArray(formats) && formats.every((value) => typeof value === 'string' && /^AKIGF v\d+\.\d+$/.test(value)),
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
  function markSigned<T extends App>(apps: T[], file: string): T[] {
    const bound = new Set<string>()
    return apps.map((app) => {
      if (app.formats.some((value) => /signed/i.test(value)))
        throw new Error(`${file} 中「${app.name}」不得手填 Signed`)
      if (app.provider === undefined) return app
      const entry = byId.get(app.provider)
      if (!entry) throw new Error(`${file} 中「${app.name}」的提供方 ID 未登记`)
      if (bound.has(app.provider)) throw new Error(`${file} 中「${app.provider}」对应多个应用`)
      bound.add(app.provider)
      const formats = app.formats.map((version) => entry.formats.includes(`${version} Signed`) ? `${version} Signed` : version)
      return { ...app, formats }
    })
  }

  /** 签发服务可以单独登记。未收录应用时，显示目录登记的服务名称。 */
  function withApps(apps: App[], file: string) {
    const localized = new Map(markSigned(apps, file).filter((app) => app.provider).map((app) => [app.provider, app]))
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
