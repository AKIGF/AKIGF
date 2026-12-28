import { createHash } from 'node:crypto'
import { isDeepStrictEqual as equal } from 'node:util'
import { createDirectory } from '../../website/.vitepress/directory.ts'

const registry = 'website/providers.json'
const appList = 'website/app-list.json'

export function requireThat(condition, message) {
  if (!condition) throw new Error(message)
}

// 只解析资料。来自 PR 的页面、脚本和构建配置均不在审核任务中执行。
function bindings(text, directory) {
  // 较早的提交没有这份文件，当时的应用列表均为空。
  if (text === undefined) return []
  const apps = JSON.parse(text)?.apps
  requireThat(Array.isArray(apps), `Missing apps in ${appList}`)
  directory.markSigned(apps)
  return apps.filter(app => app.provider !== undefined)
    .map(({ provider, name, link, formats, games }) => ({ provider, name, link, formats, games }))
    .sort((a, b) => a.provider.localeCompare(b.provider))
}

export function snapshot(read) {
  const text = read(registry)
  requireThat(text !== undefined, `Missing ${registry}`)
  const data = JSON.parse(text)
  requireThat(Array.isArray(data?.providers) && Object.keys(data).length === 1, 'Invalid signing directory')
  const list = read(appList)
  return {
    providers: data.providers,
    listed: list !== undefined,
    bindings: bindings(list, createDirectory(data.providers)),
  }
}

// 所有目录和签发关联的变动均须双人审核，已撤销的公钥不能重新启用。
export function changeKind(before, after) {
  // 构建工具会补全扩展名，网站仍可能读取改名后的列表。
  requireThat(!before.listed || after.listed, `Missing ${appList}`)
  if (equal(before.providers, after.providers) && equal(before.bindings, after.bindings)) return 'none'
  for (const service of before.providers) {
    const updated = after.providers.find(s => s.provider === service.provider)
    requireThat(updated, 'Keep registered provider IDs in the directory')
    for (const key of service.keys) {
      const next = updated.keys.find(k => k.kid === key.kid)
      requireThat(next, 'Keep registered keys in the directory')
      requireThat(key.status !== 'revoked' || next.status === 'revoked', 'A revoked key cannot be reactivated')
    }
  }
  return 'authorization'
}

export function requestNumber(body) {
  const lines = (body ?? '').split(/\r?\n/).filter(line => /^Signing-Request:/i.test(line))
  const match = lines.length === 1 && /^Signing-Request:\s*#([1-9]\d*)\s*$/i.exec(lines[0])
  return match && Number.isSafeInteger(Number(match[1])) ? Number(match[1]) : null
}

// 申请正文、申请人的补充材料、PR 说明或提交改变时，旧审核结论均不再适用。
// 不使用 updated_at 判断正文是否变化，标签、分派和关闭申请也会更新该时间。
export function reviewId(pr, issue, comments, before, after) {
  requireThat(issue && !issue.pull_request && issue.number === requestNumber(pr.body) &&
    issue.user?.id && /^\[(签发|Signing)\]/i.test(issue.title), 'Link a signing request from this repository')
  const additions = comments.filter(c => c.user?.id === issue.user.id)
    .map(c => [c.id, c.updated_at, c.body])
  const material = [
    pr.number, pr.head.sha, pr.title, pr.body,
    issue.number, issue.user.id, issue.title, issue.body, additions,
    before, after,
  ]
  return createHash('sha256').update(JSON.stringify(material)).digest('hex')
}

export function decision(review) {
  if (review.kind === 'none') return 'No change to signing permissions or public keys'
  return `Approved ${review.id}`
}

// GitHub 负责核对团队资格。逐次核对实际批准人，防止同一人包办两轮审核。
export function approvalIds(history, applicant, stages) {
  const ids = stages.map(({ name, id }) => {
    const records = history.filter(r => r.environments.some(e => e.id === id && e.name === name))
    requireThat(records.length === 1 && records[0].state === 'approved', `Missing approval for ${name}`)
    const user = records[0].user
    requireThat(user?.type === 'User' && Number.isSafeInteger(user.id) && user.id > 0,
      'Expected an individual reviewer')
    requireThat(user.id !== applicant, 'The applicant cannot review their own request')
    return user.id
  })
  requireThat(ids.length === 2 && new Set(ids).size === 2, 'Two different signing reviewers must approve')
  return ids
}
