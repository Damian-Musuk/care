// Splits big Apple Health exports (from the "Care backfill" Shortcut) into the monthly files the site reads:
//   node scripts/split-health.mjs backfill/move.json backfill/exercise.json backfill/stand.json
// Each file is a list like [{"date" : "1 Jan 2019 at 12:00 am" , "move" : "2653.3"}, …]; the activity is the
// key next to "date". Read line by line, so a stray comma from Shortcuts doesn't lose the file.
// Months that already have a file are left alone (the newer Shortcut data wins), unless --overwrite.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 }
const pad = (n) => String(n).padStart(2, '0')

function dayKey(text) {
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`
  const m = /^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(text.trim())
  return m && MONTHS[m[2].toLowerCase()] ? `${m[3]}-${pad(MONTHS[m[2].toLowerCase()])}-${pad(m[1])}` : null
}

const overwrite = process.argv.includes('--overwrite')
const row = /"date"\s*:\s*"([^"]+)"\s*,\s*"(steps|move|exercise|stand)"\s*:\s*"?([-\d.,]+)/
for (const file of process.argv.slice(2).filter((a) => !a.startsWith('--'))) {
  const byMonth = new Map()
  let activity = null
  for (const line of readFileSync(file, 'utf8').split(/\r?\n|\},\s*\{/)) {
    const m = row.exec(line)
    const day = m && dayKey(m[1])
    if (!day) continue
    activity = m[2]
    const month = day.slice(0, 7)
    byMonth.set(month, [...(byMonth.get(month) ?? []), { date: m[1], value: m[3].replace(/,/g, '') }])
  }
  if (!activity) { console.log(`${file}: no rows found`); continue }
  let written = 0, kept = 0
  for (const [month, rows] of [...byMonth].sort()) {
    const out = `public/data/${activity}-${month}.json`
    if (existsSync(out) && !overwrite) { kept++; continue }
    writeFileSync(out, '[\n' + rows.map((r) => `{"date" : "${r.date}" , "${activity}" : "${r.value}"}`).join(', \n') + '\n]\n')
    written++
  }
  console.log(`${file}: ${activity}, wrote ${written} month(s), kept ${kept} existing`)
}
