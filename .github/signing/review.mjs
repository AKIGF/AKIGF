import { appendFileSync, readFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { approvals, evaluate, latest, pages, proposal, pull, readSnapshot, reviewEnvironments, status, summary, web } from './github.mjs'
import { decision, requestNumber, requireThat } from './policy.mjs'

const { GITHUB_EVENT_NAME, GITHUB_EVENT_PATH, GITHUB_OUTPUT, GITHUB_RUN_ATTEMPT, GITHUB_RUN_ID } = process.env
const event = JSON.parse(readFileSync(GITHUB_EVENT_PATH, 'utf8'))
const dispatch = GITHUB_EVENT_NAME === 'workflow_dispatch'

// 只处理与申请有关的变更。维护者在 Issue 中讨论、分派或加标签不影响审批。
async function invalidate() {
  const { issue, comment } = event
  if (issue.pull_request || (comment && comment.user.id !== issue.user.id)) return
  for await (const pr of pages('pulls?state=open&base=main')) {
    if (requestNumber(pr.body) !== issue.number) continue
    await status(pr.head.sha, 'failure', 'Signing request updated. Start a new Signing review run.')
    summary(`Updated signing request #${issue.number}. Review [#${pr.number}](${web}/pull/${pr.number}) again.`)
  }
}

function changes(pr) {
  if (!pr.merged) return proposal(pr)
  // 发布前若申请材料有变，维护者可在 main 上发起一次新的审核。
  requireThat(dispatch && /^[a-f0-9]{40}$/.test(pr.merge_commit_sha), 'Missing merge commit')
  return [readSnapshot(pr.base.sha), readSnapshot(pr.merge_commit_sha)]
}

async function current(sha, id) {
  // 新状态写入后，列表查询可能暂时仍返回旧值。较新的审核一旦出现，旧任务不得覆盖它。
  requireThat(Number.isSafeInteger(id) && id > 0, 'Missing status identifier')
  for (const ms of [0, 500, 1000, 2000, 4000, 8000]) {
    if (ms) await delay(ms)
    const s = await latest(sha)
    if (s && s.id > id) return false
    if (s?.id === id) {
      requireThat(s.state === 'pending' && s.target_url === `${web}/actions/runs/${GITHUB_RUN_ID}`,
        'Status does not match this workflow run')
      return true
    }
    console.log(`Waiting for GitHub to list status ${id} (latest: ${s?.id ?? 'none'}).`)
  }
  throw new Error('GitHub has not returned the new signing status. Start another review.')
}

// 来自分支仓库的构建事件不一定带有 PR 编号。只认 GitHub 返回的当前提交和目标分支。
async function inspectBuild() {
  const run = event.workflow_run
  requireThat(run.event === 'pull_request' && run.workflow_id === 470032491 &&
    (!run.path || run.path === '.github/workflows/website.yml') &&
    /^[a-f0-9]{40}$/.test(run.head_sha), 'Expected a pull request build')
  const matches = []
  for await (const pr of pages('pulls?state=open&base=main')) {
    if (pr.head.sha === run.head_sha) matches.push(pr.number)
  }
  if (!matches.length) {
    summary('The build no longer matches an open pull request to main.')
    return
  }
  if (matches.length > 1) {
    await status(run.head_sha, 'failure', 'More than one open pull request uses this commit. Submit a distinct revision.')
    return
  }
  const pr = await pull(matches[0])
  if (pr.head.sha === run.head_sha) await inspect(pr)
}

async function inspect(pr) {
  if (pr.state !== 'open' && !(dispatch && pr.merged)) return
  const sha = pr.head.sha
  const pending = await status(sha, 'pending', 'Checking signing changes')
  try {
    const review = await evaluate(pr, ...changes(pr))
    if (!await current(sha, pending.id)) return
    if (review.kind === 'none') {
      await status(sha, 'success', decision(review))
      summary(decision(review))
      return
    }
    requireThat(!pr.draft, 'Mark the pull request ready for review first')
    await reviewEnvironments()
    summary('### Review signing changes')
    summary(`[Request #${review.issue}](${web}/issues/${review.issue}) · [Changes in #${pr.number}](${web}/pull/${pr.number}/files) · [Commit](${web}/commit/${sha})`)
    summary('Two different members of Signing Reviewers must approve. Applicants and anyone with a conflict of interest must recuse themselves.')
    summary(`Review ID: \`${review.id}\``)
    const outputs = { review: review.id, number: pr.number, sha, pending: pending.id }
    for (const [name, value] of Object.entries(outputs)) appendFileSync(GITHUB_OUTPUT, `${name}=${value}\n`)
  } catch (error) {
    if (await current(sha, pending.id)) {
      await status(sha, 'failure', 'Check the signing request and directory entries. See the run for details.')
    }
    throw error
  }
}

async function finish() {
  const { PR, SHA, REVIEW, PENDING, FIRST, SECOND } = process.env
  const pending = Number(PENDING)
  try {
    requireThat(FIRST === 'success' && SECOND === 'success', 'Both reviews are required')
    const pr = await pull(Number(PR))
    requireThat(pr.head.sha === SHA && !pr.draft && (pr.state === 'open' || dispatch && pr.merged),
      'The pull request changed during review')
    const review = await evaluate(pr, ...changes(pr))
    requireThat(review.id === REVIEW, 'The request or signing changes no longer match the reviewed version')
    const ids = await approvals(GITHUB_RUN_ID, review.applicant)
    requireThat(await current(SHA, pending), 'This review has been superseded')
    await status(SHA, 'success', decision(review))
    summary(`Approved by GitHub accounts ${ids.join(' and ')} for [#${pr.number}](${web}/pull/${pr.number}).`)
  } catch (error) {
    if (await current(SHA, pending)) {
      await status(SHA, 'failure', 'Two independent approvals are required. Start a new Signing review run.')
    }
    throw error
  }
}

try {
  requireThat(GITHUB_RUN_ATTEMPT === '1', 'Use Run workflow with the PR number to start a new review')
  if (process.argv[2] === 'finish') await finish()
  else if (['issues', 'issue_comment'].includes(GITHUB_EVENT_NAME)) await invalidate()
  else if (dispatch) await inspect(await pull(Number(event.inputs.pull_request)))
  else await inspectBuild()
} catch (error) {
  // 解析错误可能包含来自 PR 的内容，不将其作为工作流命令输出。
  console.error('Signing review failed:', JSON.stringify(error.message))
  process.exitCode = 1
}
