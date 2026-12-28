import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { approvalIds, changeKind, requestNumber, requireThat, reviewId, snapshot } from './policy.mjs'

export const repo = 'AKIGF/AKIGF'
export const web = `https://github.com/${repo}`
export const context = 'AKIGF / Signing review'
const { GH_TOKEN, GITHUB_RUN_ID, GITHUB_STEP_SUMMARY } = process.env

export function summary(line) {
  if (GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, line + '\n')
}

export async function api(path, body) {
  const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      ...(GH_TOKEN ? { Authorization: `Bearer ${GH_TOKEN}` } : {}),
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: body && JSON.stringify(body),
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  })
  requireThat(response.ok, `GitHub API ${path} returned ${response.status}`)
  return response.json()
}

export async function* pages(path) {
  for (let page = 1; ; page++) {
    const items = await api(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`)
    requireThat(Array.isArray(items), 'Expected a list from GitHub')
    yield* items
    if (items.length < 100) return
  }
}

export function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 })
}

export function readSnapshot(sha) {
  requireThat(/^[a-f0-9]{40}$/.test(sha), 'Invalid commit identifier')
  return snapshot(path => {
    const entry = git('ls-tree', sha, '--', path)
    if (!entry) return undefined
    requireThat(entry.startsWith('100644 blob '), `Expected a regular file at ${path}`)
    return git('show', `${sha}:${path}`)
  })
}

export async function pull(number) {
  requireThat(Number.isSafeInteger(number) && number > 0, 'Invalid pull request number')
  const pr = await api(`pulls/${number}`)
  requireThat(pr.number === number && pr.base.repo.full_name === repo && pr.base.ref === 'main',
    'Only pull requests to AKIGF/AKIGF main can be reviewed')
  return pr
}

// 仅从本仓库的 PR 引用读取两个固定文件。工作区始终使用 main 上的审核代码。
export function proposal(pr) {
  git('fetch', '--quiet', '--no-tags', '--no-recurse-submodules',
    `${web}.git`, `refs/pull/${pr.number}/head`)
  requireThat(git('rev-parse', 'FETCH_HEAD').trim() === pr.head.sha, 'Pull request changed during review')
  return [readSnapshot(pr.base.sha), readSnapshot(pr.head.sha)]
}

export async function evaluate(pr, before, after) {
  const kind = changeKind(before, after)
  if (kind === 'none') return { kind }
  const number = requestNumber(pr.body)
  requireThat(number, 'Include a single line “Signing-Request: #123” in the PR description, using the signing issue number')
  const issue = await api(`issues/${number}`)
  const comments = []
  for await (const comment of pages(`issues/${number}/comments`)) comments.push(comment)
  const id = reviewId(pr, issue, comments, before, after)
  return { kind, id, issue: number, applicant: issue.user.id }
}

export async function status(sha, state, description) {
  requireThat(/^[a-f0-9]{40}$/.test(sha), 'Missing PR head')
  return api(`statuses/${sha}`, {
    state, description, context,
    target_url: `${web}/actions/runs/${GITHUB_RUN_ID}`,
  })
}

export async function latest(sha) {
  for await (const s of pages(`commits/${sha}/statuses`)) {
    if (s.context.toLowerCase() === context.toLowerCase()) return s
  }
}

export async function reviewEnvironments() {
  return Promise.all(['signing-review-1', 'signing-review-2'].map(async name => {
    const env = await api(`environments/${name}`)
    requireThat(env.name === name && Number.isSafeInteger(env.id), 'Missing signing review environment')
    const rule = env.protection_rules.find(r => r.type === 'required_reviewers')
    requireThat(env.can_admins_bypass === false, 'Administrator bypass must be disabled')
    requireThat(rule?.reviewers?.length === 1 && rule.reviewers[0].type === 'Team' &&
      rule.reviewers[0].reviewer?.id === 21333015, 'Only Signing Reviewers may approve this stage')
    return env
  }))
}

export async function approvals(run, applicant) {
  const stages = await reviewEnvironments()
  const history = await api(`actions/runs/${run}/approvals`)
  return approvalIds(history, applicant, stages)
}
