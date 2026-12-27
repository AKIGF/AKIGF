import { isDeepStrictEqual as equal } from 'node:util'
import { fileURLToPath } from 'node:url'
import { api, approvals, evaluate, git, latest, pages, pull, readSnapshot, summary, web } from './github.mjs'
import { changeKind, decision, requireThat } from './policy.mjs'

// 以最近一次成功发布为准。未发布的目录变更也要检查，不能只比较最后一次推送。
async function deployedCommit() {
  for await (const d of pages('deployments?environment=production&ref=main')) {
    if (d.ref !== 'main' || d.performed_via_github_app?.id !== 15368) continue
    for await (const s of pages(`deployments/${d.id}/statuses`)) {
      if (s.state !== 'success') continue
      const run = s.log_url?.match(/^https:\/\/github\.com\/AKIGF\/AKIGF\/actions\/runs\/(\d+)\/job\/\d+$/)?.[1]
      if (!run) continue
      const workflow = await api(`actions/runs/${run}`)
      if (workflow.path === '.github/workflows/website.yml' && workflow.head_sha === d.sha &&
        workflow.head_branch === 'main') return d.sha
    }
  }
  throw new Error('No successful production deployment found')
}

export function checkStatus(status, review) {
  const run = status?.target_url?.match(/^https:\/\/github\.com\/AKIGF\/AKIGF\/actions\/runs\/(\d+)$/)?.[1]
  requireThat(run && status.state === 'success' && status.creator?.id === 41898282 &&
    status.description === decision(review), 'No matching approval for this signing change')
  return run
}

async function mergedPull(sha) {
  const matches = []
  for await (const p of pages(`commits/${sha}/pulls`)) {
    if (p.merged_at && p.base.ref === 'main' && p.merge_commit_sha === sha) matches.push(p)
  }
  requireThat(matches.length === 1, 'Expected one merged pull request for a signing change')
  return pull(matches[0].number)
}

async function verifyMerge(pr, before, after) {
  const review = await evaluate(pr, before, after)
  const run = checkStatus(await latest(pr.head.sha), review)
  const workflow = await api(`actions/runs/${run}`)
  requireThat(workflow.path === '.github/workflows/signing-review.yml' && workflow.run_attempt === 1 &&
    ['pull_request_target', 'workflow_dispatch'].includes(workflow.event), 'Unexpected signing workflow')
  await approvals(run, review.applicant)
  summary(`Verified [#${pr.number}](${web}/pull/${pr.number}) against [the review](${web}/actions/runs/${run}).`)
}

export async function verifyRange(base, head, verify = verifyMerge, find = mergedPull) {
  const initial = readSnapshot(base)
  let after = readSnapshot(head)
  git('merge-base', '--is-ancestor', base, head)
  if (equal(initial, after)) return
  // 按 PR 追溯，避免把一次变基合并中的多次提交当作多份申请。
  while (head !== base) {
    const pr = await find(head)
    const previous = pr.base.sha
    requireThat(pr.merged && pr.merge_commit_sha === head && previous !== head, 'Invalid merge history')
    const before = readSnapshot(previous)
    git('merge-base', '--is-ancestor', base, previous)
    git('merge-base', '--is-ancestor', previous, head)
    if (changeKind(before, after) !== 'none') await verify(pr, before, after)
    head = previous
    after = before
  }
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const base = await deployedCommit()
  await verifyRange(base, process.env.GITHUB_SHA)
  summary(`Checked all signing changes since [${base.slice(0, 7)}](${web}/commit/${base}).`)
}
