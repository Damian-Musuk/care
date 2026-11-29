import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/**
 * Bundles the iPhone Shortcut's health files into one file per year (data/health-2024.json), so the
 * Year and Decade views load a handful of files instead of hundreds. The monthly and daily files are
 * still published as they are, for the Month view.
 */
function healthByYear(): Plugin {
  return {
    name: 'health-by-year',
    apply: 'build',
    generateBundle() {
      const dir = resolve(import.meta.dirname, 'public/data')
      const years = new Map<string, { months: Record<string, Record<string, unknown>>; daily: Record<string, string> }>()
      const year = (y: string) => years.get(y) ?? years.set(y, { months: {}, daily: {} }).get(y)!
      for (const name of readdirSync(dir)) {
        const monthly = name.match(/^(steps|move|exercise|stand)-((\d{4})-\d{2})\.json$/)
        const dayFile = name.match(/^activity-((\d{4})-\d{2}-\d{2})\.json$/)
        try {
          if (monthly) {
            const months = year(monthly[3]).months
            ;(months[monthly[2]] ??= {})[monthly[1]] = JSON.parse(readFileSync(resolve(dir, name), 'utf8'))
          } else if (dayFile) {
            year(dayFile[2]).daily[dayFile[1]] = readFileSync(resolve(dir, name), 'utf8')
          }
        } catch { /* a broken file just doesn't show in the Year and Decade views */ }
      }
      for (const [y, data] of years) {
        this.emitFile({ type: 'asset', fileName: `data/health-${y}.json`, source: JSON.stringify(data) })
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), healthByYear()],
  build: {
    rollupOptions: {
      // /post/ gets its own page so its home screen app ("Care Post") opens at /post/,
      // even on phones that read the manifest before any script runs.
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        post: resolve(import.meta.dirname, 'post/index.html'),
      },
    },
  },
})
