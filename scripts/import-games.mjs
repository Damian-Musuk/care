// Keeps a history of the days games were played, for the 🎮 on the calendar.
// games.damian-mus.uk/games.json only holds each game's latest "lastPlayed" date, so every run adds any
// new (day, game) pairs to public/data/games-played.json, and older days are never lost.
//   node scripts/import-games.mjs                 fetch the live list
//   node scripts/import-games.mjs some-file.json  use a saved list instead (an array of {name, date, play, img}
//                                                 or the games.json shape)
import { readFile, writeFile } from 'node:fs/promises'

const SITE = 'https://games.damian-mus.uk/'
const OUT = 'public/data/games-played.json'

async function loadGames() {
  const file = process.argv[2]
  if (file) return JSON.parse(await readFile(file, 'utf8'))
  const res = await fetch(new URL('games.json', SITE), { headers: { 'User-Agent': 'care-journal-importer', Accept: 'application/json' } })
  if (!res.ok) throw new Error(`games.json: HTTP ${res.status}`)
  return res.json()
}

const raw = await loadGames()
const games = (Array.isArray(raw) ? raw : raw.games ?? []).map((g) => ({ ...g, date: g.date ?? g.lastPlayed }))

let played = {}
try { played = JSON.parse(await readFile(OUT, 'utf8')) } catch { /* first run */ }

let added = 0
for (const g of games) {
  const date = String(g.date ?? '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !g.name) continue
  const day = (played[date] ??= [])
  if (day.some((x) => x.name === g.name)) continue
  const item = { name: g.name }
  if (g.play) item.play = g.play
  if (g.img) item.img = new URL(g.img, SITE).href
  day.push(item)
  added++
}

const sorted = Object.fromEntries(Object.keys(played).sort().map((d) => [d, played[d].sort((a, b) => a.name.localeCompare(b.name))]))
await writeFile(OUT, JSON.stringify(sorted, null, 1) + '\n')
console.log(added ? `Added ${added} game day(s).` : 'Nothing new.')
