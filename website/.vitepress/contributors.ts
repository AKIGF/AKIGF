import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const cache = new Map<string, string[]>()

/** 按源文档统计作者，跟随文件更名。只把去重后的显示名交给页面。 */
export function contributors(source: string, directory = root): string[] {
  if (!existsSync(join(directory, '.git'))) return []
  const cacheable = directory === root && process.env.NODE_ENV === 'production'
  if (cacheable && cache.has(source)) return cache.get(source)!

  let log: string
  try {
    log = execFileSync('git', [
      'log', '--follow', '--no-show-signature',
      '--format=%aN%x00%(trailers:key=Co-authored-by,valueonly,separator=%x00)%x00',
      '--', source,
    ], {
      cwd: directory,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' },
    })
  } catch {
    // 空仓库、无 Git 环境或不可读取的提交历史均不显示署名。
    return []
  }

  const names = new Set<string>()
  for (const entry of log.split('\0')) {
    const name = entry.split('<', 1)[0].trim()
    if (name && !/[@>\r\n]/.test(name)) names.add(name)
  }
  const list = [...names]
  if (cacheable) cache.set(source, list)
  return list
}
