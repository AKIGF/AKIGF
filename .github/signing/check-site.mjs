import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { createDirectory } from '../../website/.vitepress/directory.ts'

// 逐一核对官网生成的公钥目录和每把公钥的查询结果。
const root = 'website/.vitepress/dist'
const { providers } = JSON.parse(readFileSync('website/providers.json', 'utf8'))
const { files } = createDirectory(providers)
if (!lstatSync(join(root, 'v1')).isDirectory()) throw new Error('Expected a public key directory')
for (const name of readdirSync(join(root, 'v1'), { recursive: true })) {
  const path = join('v1', name)
  const file = join(root, path)
  const stat = lstatSync(file)
  if (stat.isDirectory()) continue
  if (!stat.isFile() || !files.has(path) || !isDeepStrictEqual(JSON.parse(readFileSync(file, 'utf8')), files.get(path))) {
    throw new Error('Unexpected public key directory contents')
  }
  files.delete(path)
}
if (files.size) throw new Error('Incomplete public key directory')
