import react from '@vitejs/plugin-react'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/**
 * Bundles the iPhone Shortcut's health files into one file per year (data/health-2024.json), so the
 * Year and Decade views load a handful of files instead of hundreds. The monthly and daily files are
 * still published as they are, for the Month view.
 */
const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }

/** "1 Dec 2017 at 1:00 am" or "2017-12-01…" → "2017-12-01". */
function dayKey(text: string | undefined): string | null {
  if (!text) return null
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`
  const m = /^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(text.trim())
  const month = m && MONTHS[m[2].toLowerCase()]
  return month ? `${m[3]}-${String(month).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null
}

/** Same as readHealthList in src/healthData.ts: JSON, or the Shortcut's near-JSON read row by row. */
function readHealthList(text: string): unknown[] {
  try {
    const list = JSON.parse(text)
    if (Array.isArray(list)) return list
  } catch { /* fall through */ }
  return [...text.matchAll(/"date"\s*:\s*"([^"]+)"\s*[,:]\s*"([^"]+)"\s*:\s*"?([-\d.,]+)/g)]
    .map((m) => ({ date: m[1], [m[2]]: m[3] }))
}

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
        const monthFile = name.match(/^activity-((\d{4})-\d{2})\.json$/)
        try {
          if (monthly) {
            const months = year(monthly[3]).months
            // Only rows from the file's own month (a looped Shortcut once wrote other months into wrong files).
            const rows = readHealthList(readFileSync(resolve(dir, name), 'utf8'))
              .filter((r) => dayKey((r as { date?: string }).date)?.startsWith(monthly[2]))
            ;(months[monthly[2]] ??= {})[monthly[1]] = rows
          } else if (dayFile) {
            year(dayFile[2]).daily[dayFile[1]] = readFileSync(resolve(dir, name), 'utf8')
          } else if (monthFile) {
            // A whole month of hourly rows (the Shortcut looped by month): split it into days.
            const days = new Map<string, Set<string>>()
            for (const line of readFileSync(resolve(dir, name), 'utf8').split(/\r?\n|\},\s*\{/)) {
              const day = dayKey(/"date"\s*:\s*"([^"]+)"/.exec(line)?.[1])
              if (!day) continue
              // The same hour can be in two months' files (a range ending at midnight); count it once.
              days.set(day, (days.get(day) ?? new Set()).add(line.trim().replace(/^\{|\}?,?$/g, '')))
            }
            for (const [day, lines] of days) {
              const daily = year(day.slice(0, 4)).daily
              daily[day] ??= [...lines].map((l) => `{${l}}`).join('\n')
            }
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
        // The Sourdough and Keto guides on their own, to share (own title and link preview).
        sourdough: resolve(import.meta.dirname, 'sourdough/index.html'),
        keto: resolve(import.meta.dirname, 'keto/index.html'),
      },
    },
  },
})
