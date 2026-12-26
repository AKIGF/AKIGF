import { unwatchFile, watchFile, type Stats } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

/** 本地预览使用官网实际安装的校验器。更新本地包时一并刷新校验页。 */
export const preview: Plugin = {
  name: 'akigf-preview',
  apply: 'serve',
  config: () => ({
    // 排除经常替换的校验器，仍为 CommonJS 依赖 Ajv 生成浏览器可用的模块。
    optimizeDeps: { exclude: ['@akigf/validator'], include: ['ajv/dist/2020.js'] },
  }),
  configureServer(server) {
    // Vite 默认忽略 node_modules。仅跟踪实际使用的入口，兼容 npm 安装时替换文件。
    const core = fileURLToPath(import.meta.resolve('@akigf/validator/core'))
    const update = (stat: Stats) => {
      if (stat.size) server.watcher.emit('change', core)
    }
    watchFile(core, { interval: 600, persistent: false }, update)
    server.httpServer?.once('close', () => unwatchFile(core, update))
  },
}
