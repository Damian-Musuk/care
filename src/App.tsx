import { ChevronLeft, ChevronRight, PenLine } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ACTIVITIES, dayActivities } from './activities'
import { Calendar } from './Calendar'
import { PeriodGrid, type PeriodCell } from './PeriodGrid'
import { BRANCH, REPO_NAME, REPO_OWNER, STEP_GOAL, activityFileName } from './config'
import { addMonths, dateKey, longDate, monthTitle, parseKey, todayKey } from './dates'
import { DayView } from './DayView'
import { DrinksGuide } from './DrinksGuide'
import { EditorSetup } from './EditorSetup'
import { EntryForm, type EntryDraft } from './EntryForm'
import { explain, getToken, loadLatest, save, setToken as storeToken, type Change } from './github'
import { newId } from './images'
import { KetoGrid } from './KetoGrid'
import { Lightbox } from './Lightbox'
import { SourdoughGuide } from './SourdoughGuide'
import { average, change, kg, readWeights, weightsByDay, WEIGHT_START, type WeightReading } from './weight'
import { WeightStats } from './WeightStats'
import { ringsClosed, ringsFromUrl } from './ringsData'
import { ASSUMED_STAND_HOURS, DAILY_FILES_FROM, HEALTH_ACTIVITIES, readHealthList, STAND_ASSUMED_BEFORE, RING_GOALS, dailyFileName, parseDailyFile, parseHealthFile, type HealthActivity } from './healthData'
import type { Entry, Journal, Photo, Rings, WordleData, WordleDay } from './types'

const EMPTY_JOURNAL: Journal = { version: 1, days: {} }
const EMPTY_WORDLE: WordleData = { photos: {}, hidden: [] }
/** The address as it first arrived, before the month/day sync rewrites it (keeps rings from the Shortcut). */
const START_SEARCH = location.search

function readUrl() {
  const p = new URLSearchParams(location.search)
  const today = parseKey(todayKey())
  const m = p.get('m')?.match(/^(\d{4})-(\d{2})$/)
  const d = p.get('d')
  const fromDay = d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? parseKey(d) : null
  return {
    year: m ? +m[1] : fromDay?.year ?? today.year,
    month: m ? +m[2] - 1 : fromDay?.month ?? today.month,
    day: fromDay ? d! : null,
    mode: (['year', 'decade'].includes(p.get('v') ?? '') ? p.get('v') : 'month') as Mode,
  }
}

type Mode = 'month' | 'year' | 'decade'
const MODES: [Mode, string][] = [['month', 'Month'], ['year', 'Year'], ['decade', 'Decade']]
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** The first year with health data; the Year and Decade views don't ask for files before it. */
const HEALTH_FROM_YEAR = 2017

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

/** Ratings hidden from visitors (Australian MA15+, R18+, X18+, Refused Classification). */
const ADULT_RATINGS = /^(MA ?15|R ?18|X ?18|RC)/i

export default function App() {
  const [initial] = useState(readUrl)
  // Rings sent by the iPhone Shortcut, waiting to be saved.
  const [incomingRings, setIncomingRings] = useState(() => ringsFromUrl(location.search))
  const [journal, setJournal] = useState<Journal>(EMPTY_JOURNAL)
  const [wordle, setWordle] = useState<WordleData>(EMPTY_WORDLE)
  const [mode, setMode] = useState<Mode>(initial.mode)
  const [popup, setPopup] = useState<'keto' | 'sourdough' | 'drinks' | 'weight' | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [health, setHealth] = useState<Partial<Record<HealthActivity, Record<string, number>>>>({})
  // Totals from the daily files, kept apart so a monthly file loading later can't overwrite them.
  const [daily, setDaily] = useState<Record<string, Partial<Record<HealthActivity, number>>>>({})
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [token, setTokenState] = useState<string | null>(getToken)
  const [view, setView] = useState(() => incomingRings ? { year: +incomingRings.date.slice(0, 4), month: +incomingRings.date.slice(5, 7) - 1 } : { year: initial.year, month: initial.month })
  const [selected, setSelected] = useState<string | null>(incomingRings?.date ?? initial.day)
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null)
  const [showSetup, setShowSetup] = useState(false)
  const [lightbox, setLightbox] = useState<{ photos: Photo[]; index: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [saveError, setSaveError] = useState('')
  const today = todayKey()
  const editing = !!token

  // Load: the published files for everyone; the newest versions straight from GitHub for the editor.
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        if (token) {
          const latest = await loadLatest(token)
          if (cancelled) return
          setJournal(latest.journal)
          setWordle(latest.wordle)
        } else {
          const [j, w] = await Promise.all([
            fetch(`${import.meta.env.BASE_URL}data/journal.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : EMPTY_JOURNAL)),
            fetch(`${import.meta.env.BASE_URL}data/wordle.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : EMPTY_WORDLE)).catch(() => EMPTY_WORDLE),
          ])
          if (cancelled) return
          setJournal(j)
          setWordle(w)
        }
        setLoadError('')
      } catch (e) {
        if (!cancelled) setLoadError(`Couldn't load the journal: ${(e as Error).message}`)
      } finally {
        if (!cancelled) setLoaded(true)
      }
    }
    load()
    return () => { cancelled = true }
  }, [token])

  // Games played, from games.damian-mus.uk's "Last played" dates (kept by the hourly importer).
  const [gamesPlayed, setGamesPlayed] = useState<Record<string, { name: string; play?: string; img?: string; classification?: string }[]>>({})
  useEffect(() => {
    const url = token
      ? `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/public/data/games-played.json`
      : `${import.meta.env.BASE_URL}data/games-played.json`
    fetch(url, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : {}))
      .then(setGamesPlayed)
      .catch(() => {})
  }, [token])

  // Smart-scale weigh-ins (public/data/_hfdata.json).
  const [allWeights, setWeights] = useState<WeightReading[]>([])
  // Only weigh-ins from WEIGHT_START count for the popup and calendar.
  const weights = useMemo(() => allWeights.filter((r) => r.date >= WEIGHT_START), [allWeights])
  useEffect(() => {
    const url = token
      ? `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/public/data/_hfdata.json`
      : `${import.meta.env.BASE_URL}data/_hfdata.json`
    fetch(url, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setWeights(readWeights(d)))
      .catch(() => {})
  }, [token])
  const weightDays = useMemo(() => weightsByDay(weights), [weights])

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/wordle-answers.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : {}))
      .then(setAnswers)
      .catch(() => {})
  }, [])

  // Health data from the iPhone Shortcut: one file per activity per month (public/data/steps-2026-11.json,
  // move-…, exercise-…, stand-…). Loads the month on screen plus the months either side, so swiping across
  // a month edge has them. The editor reads GitHub directly so a fresh upload shows at once.
  const healthFiles = useRef(new Set<string>())
  useEffect(() => {
    for (const d of [-1, 0, 1]) {
      const m = addMonths(view.year, view.month, d)
      for (const activity of HEALTH_ACTIVITIES) {
        const name = activityFileName(activity, m.year, m.month)
        const key = `${token ? 'github' : 'site'}:${name}`
        if (healthFiles.current.has(key)) continue
        healthFiles.current.add(key)
        const url = token
          ? `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/public/data/${name}`
          : `${import.meta.env.BASE_URL}data/${name}`
        fetch(url, { cache: 'no-cache' })
          .then((r) => (r.ok ? r.text() : '[]'))
          .then((text) => {
            // Only days in the file's own month (a looped Shortcut once wrote other months into wrong files).
            const found = Object.fromEntries(Object.entries(parseHealthFile(activity, readHealthList(text)))
              .filter(([date]) => name.includes(date.slice(0, 7))))
            if (Object.keys(found).length) setHealth((h) => ({ ...h, [activity]: { ...h[activity], ...found } }))
          })
          .catch(() => healthFiles.current.delete(key))
      }
    }
    // From DAILY_FILES_FROM the Shortcut sends one file per day (public/data/activity-2026-11-27.json),
    // which wins over the monthly files for that day. Only days on screen, up to today, are asked for.
    const first = dateKey(view.year, view.month, 1)
    for (let day = 1; day <= 31; day++) {
      const date = dateKey(view.year, view.month, day)
      if (date.slice(0, 7) !== first.slice(0, 7) || date < DAILY_FILES_FROM || date > todayKey()) continue
      const name = dailyFileName(date)
      const key = `${token ? 'github' : 'site'}:${name}`
      if (healthFiles.current.has(key)) continue
      healthFiles.current.add(key)
      const url = token
        ? `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/public/data/${name}`
        : `${import.meta.env.BASE_URL}data/${name}`
      fetch(url, { cache: 'no-cache' })
        .then((r) => (r.ok ? r.text() : ''))
        .then((text) => {
          const totals = parseDailyFile(date, text)
          if (!Object.keys(totals).length) return
          setDaily((d) => ({ ...d, [date]: totals }))
        })
        .catch(() => healthFiles.current.delete(key))
    }
  }, [view, token])

  // One bundled file per year (made at build time from the monthly files and the Shortcut's activity files).
  // The Year and Decade views need it; the Month view uses it for old months that only have activity-YYYY-MM.json.
  // What the Month view loaded itself wins, as it can be newer.
  const yearFiles = useRef(new Set<number>())
  useEffect(() => {
    const first = mode === 'year' ? view.year : Math.floor(view.year / 10) * 10
    const last = mode === 'year' ? view.year : first + 9
    for (let y = Math.max(first, HEALTH_FROM_YEAR); y <= Math.min(last, parseKey(todayKey()).year); y++) {
      if (yearFiles.current.has(y)) continue
      yearFiles.current.add(y)
      fetch(`${import.meta.env.BASE_URL}data/health-${y}.json`, { cache: 'no-cache' })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { months?: Record<string, Partial<Record<HealthActivity, unknown>>>; daily?: Record<string, string> } | null) => {
          if (!data) return
          const found: Partial<Record<HealthActivity, Record<string, number>>> = {}
          for (const files of Object.values(data.months ?? {})) {
            for (const activity of HEALTH_ACTIVITIES) {
              if (files[activity] === undefined) continue
              found[activity] = { ...found[activity], ...parseHealthFile(activity, files[activity]) }
            }
          }
          setHealth((h) => {
            const next = { ...h }
            for (const a of HEALTH_ACTIVITIES) if (found[a]) next[a] = { ...found[a], ...h[a] }
            return next
          })
          const days: Record<string, Partial<Record<HealthActivity, number>>> = {}
          for (const [date, text] of Object.entries(data.daily ?? {})) {
            const totals = parseDailyFile(date, text)
            if (Object.keys(totals).length) days[date] = totals
          }
          setDaily((d) => ({ ...days, ...d }))
        })
        .catch(() => yearFiles.current.delete(y))
    }
  }, [mode, view.year])

  // Keep the address in step so a link to a month or a day can be shared.
  useEffect(() => {
    const p = new URLSearchParams()
    p.set('m', `${view.year}-${String(view.month + 1).padStart(2, '0')}`)
    if (mode !== 'month') p.set('v', mode)
    if (selected) p.set('d', selected)
    history.replaceState(null, '', `${location.pathname}?${p}`)
  }, [view, selected, mode])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), toast.startsWith("Couldn't") ? 10000 : 4000)
    return () => clearTimeout(t)
  }, [toast])

  // Photos saved in the last minute aren't on the live site yet, so the editor reads them from GitHub.
  const photoUrl = useCallback((path: string) =>
    editing ? `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/public/${path}` : `/${path}`, [editing])

  // One Wordle per day: typed guesses win, then guesses read off a screenshot.
  const wordleByDate = useMemo(() => {
    const hidden = new Set(wordle.hidden ?? [])
    const byDate = new Map<string, WordleDay>()
    for (const [guid, w] of Object.entries(wordle.photos)) {
      if (hidden.has(guid)) continue
      if (!w.guesses?.length || byDate.has(w.date)) continue
      byDate.set(w.date, { date: w.date, guesses: w.guesses, answer: w.answer, typed: false, guid })
    }
    for (const [date, day] of Object.entries(journal.days)) {
      if (!day.wordle?.length) continue
      const shot = byDate.get(date)
      byDate.set(date, { date, guesses: day.wordle, typed: true, guid: shot?.guid })
    }
    const map = new Map<string, Entry>()
    for (const [date, info] of byDate) {
      info.answer = answers[date] ?? info.answer
      map.set(date, { id: `wordle:${date}`, activity: 'puzzle', title: 'Wordle', auto: true, wordle: info })
    }
    return map
  }, [wordle, journal, answers])

  const entriesFor = useCallback((key: string) => {
    const w = wordleByDate.get(key)
    // Rings saved from the Shortcut link win; otherwise build them from the monthly files.
    const get = (a: HealthActivity) => daily[key]?.[a] ?? health[a]?.[key]
    const move = get('move'), exercise = get('exercise')
    const stand = get('stand') ?? (key < STAND_ASSUMED_BEFORE && (move !== undefined || exercise !== undefined) ? ASSUMED_STAND_HOURS : undefined)
    const fromFiles: Rings | undefined = move !== undefined || exercise !== undefined || stand !== undefined
      ? { move: move ?? 0, moveGoal: RING_GOALS.move, moveUnit: RING_GOALS.moveUnit, exercise: exercise ?? 0, exerciseGoal: RING_GOALS.exercise, stand: stand ?? 0, standGoal: RING_GOALS.stand }
      : undefined
    const r = journal.days[key]?.rings ?? fromFiles
    const rings: Entry[] = r ? [{ id: `rings:${key}`, activity: 'rings', auto: true, rings: r, noEmoji: !ringsClosed(r) }] : []
    const n = get('steps') === undefined ? undefined : Math.round(get('steps')!)
    const walked: Entry[] = n !== undefined
      ? [{ id: `steps:${key}`, activity: 'steps', auto: true, steps: n, title: `${n.toLocaleString('en-AU')} steps`, note: n >= STEP_GOAL ? 'Step goal reached.' : `Goal is ${STEP_GOAL.toLocaleString('en-AU')}.`, noEmoji: n < STEP_GOAL }]
      : []
    // Visitors don't see games rated MA15+ or R18+; the editor sees everything.
    const played = (gamesPlayed[key] ?? []).filter((g) => editing || !ADULT_RATINGS.test(g.classification ?? ''))
    const games: Entry[] = played.length
      ? [{ id: `game:${key}`, activity: 'game', auto: true, title: played.length === 1 ? played[0].name : `${played.length} games`,
          games: played, link: 'https://games.damian-mus.uk/' }]
      : []
    // The day's weigh-in goes last, compared with the one before it.
    const wr = weightDays.get(key)
    let weighed: Entry[] = []
    if (wr) {
      const i = weights.indexOf(wr)
      const prev = weights.slice(0, i).reverse().find((r) => r.date.slice(0, 10) < key)
      const bits = [
        wr.bodyFatPct !== undefined && `Body fat ${wr.bodyFatPct}%`,
        wr.musclePct !== undefined && `Muscle ${wr.musclePct}%`,
        wr.bmi !== undefined && `BMI ${wr.bmi}`,
      ].filter(Boolean).join(' · ')
      const since = prev ? `${change(wr.weightKg - prev.weightKg)} since ${longDate(prev.date.slice(0, 10))}.` : ''
      weighed = [{ id: `weight:${key}`, activity: 'weight', auto: true, title: kg(wr.weightKg), weight: wr, note: [bits, since].filter(Boolean).join('\n') }]
    }
    return [...rings, ...walked, ...(w ? [w] : []), ...games, ...(journal.days[key]?.entries ?? []), ...weighed]
  }, [journal, wordleByDate, health, daily, gamesPlayed, editing, weightDays, weights])

  const hasNote = useCallback((key: string) => !!journal.days[key]?.note, [journal])

  async function run(change: Change, done: string) {
    if (!token) return false
    setBusy(true)
    try {
      setSaveError('')
      const result = await save(token, change)
      setJournal(result.journal)
      setWordle(result.wordle)
      setToast(`${done} Everyone will see it in about a minute.`)
      return true
    } catch (e) {
      const message = `Couldn't save. ${explain(e)}`
      setSaveError(message)
      setToast(message)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function saveEntry(date: string, draft: EntryDraft) {
    const [y, m] = date.split('-')
    const added: Photo[] = draft.newPhotos.map((p) => ({
      src: `photos/${y}/${m}/${p.id}.jpg`,
      thumb: `photos/${y}/${m}/${p.id}.thumb.jpg`,
    }))
    const entry: Entry = { ...draft.entry }
    if (added.length) entry.photos = [...(entry.photos ?? []), ...added]
    const ok = await run({
      message: `${date}: ${entry.title ?? entry.activity}`,
      addFiles: draft.newPhotos.flatMap((p, i) => [
        { path: `public/${added[i].src}`, base64: p.full },
        { path: `public/${added[i].thumb}`, base64: p.thumb },
      ]),
      deleteFiles: draft.removedPhotos.flatMap((p) => [p.src, p.thumb].filter(Boolean).map((s) => `public/${s}`)),
      journal: (j) => {
        const day = j.days[date] ?? { entries: [] }
        const i = day.entries.findIndex((e) => e.id === entry.id)
        if (i >= 0) day.entries[i] = entry
        else day.entries.push(entry)
        j.days[date] = day
        return j
      },
    }, 'Saved.')
    if (ok) {
      draft.newPhotos.forEach((p) => URL.revokeObjectURL(p.preview))
      setEditingEntry(null)
    }
  }

  function deleteEntry(date: string, entry: Entry) {
    if (!confirm(`Delete “${entry.title ?? 'this entry'}”${entry.photos?.length ? ' and its photos' : ''}?`)) return
    run({
      message: `${date}: delete ${entry.title ?? entry.activity}`,
      deleteFiles: (entry.photos ?? []).flatMap((p) => [p.src, p.thumb].filter(Boolean).map((s) => `public/${s}`)),
      journal: (j) => {
        const day = j.days[date]
        if (!day) return j
        day.entries = day.entries.filter((e) => e.id !== entry.id)
        if (!day.entries.length && !day.note && !day.wordle && !day.rings) delete j.days[date]
        return j
      },
    }, 'Deleted.')
  }

  function hideWordle(date: string, entry: Entry) {
    const guid = entry.wordle?.guid
    if (!guid || !confirm('Hide this Wordle from the journal?')) return
    run({
      message: `${date}: hide a Wordle`,
      wordle: (w) => ({ ...w, hidden: [...new Set([...(w.hidden ?? []), guid])] }),
    }, 'Hidden.')
  }

  function saveWordle(date: string, guesses: string[] | null) {
    return run({
      message: `${date}: Wordle`,
      journal: (j) => {
        const day = j.days[date] ?? { entries: [] }
        if (guesses) day.wordle = guesses
        else delete day.wordle
        if (!day.entries.length && !day.note && !day.wordle && !day.rings) delete j.days[date]
        else j.days[date] = day
        return j
      },
    }, 'Wordle saved.')
  }

  function step(delta: number) {
    if (!selected) return
    const { year, month, day } = parseKey(selected)
    const next = new Date(Date.UTC(year, month, day + delta))
    setSelected(dateKey(next.getUTCFullYear(), next.getUTCMonth(), next.getUTCDate()))
    setView({ year: next.getUTCFullYear(), month: next.getUTCMonth() })
  }

  function saveNote(date: string, note: string) {
    run({
      message: `${date}: note`,
      journal: (j) => {
        const day = j.days[date] ?? { entries: [] }
        if (note) day.note = note
        else delete day.note
        if (!day.entries.length && !day.note && !day.wordle && !day.rings) delete j.days[date]
        else j.days[date] = day
        return j
      },
    }, 'Note saved.')
  }

  // Save rings from the Shortcut once editing is available in this browser.
  const savingRings = useRef(false)
  useEffect(() => {
    // Without editing the banner below asks for it; once it's on, this runs again and saves.
    if (!incomingRings || !token || savingRings.current) return
    savingRings.current = true
    const { date, rings } = incomingRings
    run({
      message: `${date}: activity rings`,
      journal: (j) => {
        const day = j.days[date] ?? { entries: [] }
        day.rings = rings
        j.days[date] = day
        return j
      },
    }, ringsClosed(rings) ? 'Rings saved. All closed! 🎉' : 'Rings saved.').finally(() => {
      savingRings.current = false
      setIncomingRings(null)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingRings, token])

  const [slide, setSlide] = useState(0)
  const stride = mode === 'month' ? 1 : mode === 'year' ? 12 : 120
  const go = (delta: number) => { setSlide(delta); setView((v) => addMonths(v.year, v.month, delta * stride)) }
  const t = parseKey(today)
  const decadeStart = Math.floor(view.year / 10) * 10
  const onThisPeriod = mode === 'month' ? view.year === t.year && view.month === t.month
    : mode === 'year' ? view.year === t.year
    : decadeStart === Math.floor(t.year / 10) * 10
  const title = mode === 'month' ? monthTitle(view.year, view.month) : mode === 'year' ? String(view.year) : `${decadeStart}s`
  const switchTo = (m: Mode, year = view.year, month = view.month) => { setSlide(0); setMode(m); setView({ year, month }) }

  // Days with each activity in a stretch of months, and which activities showed up in each month.
  const monthActivities = useCallback((year: number, month: number, counts: Record<string, number>) => {
    const seen = new Set<string>()
    for (let day = 1; day <= daysInMonth(year, month); day++) {
      for (const id of dayActivities(entriesFor(dateKey(year, month, day)))) {
        counts[id] = (counts[id] ?? 0) + 1
        seen.add(id)
      }
    }
    return ACTIVITIES.map((a) => a.id).filter((id) => seen.has(id))
  }, [entriesFor])

  // How many days each activity shows in the month, year or decade on screen (the legend counts),
  // plus the squares for the Year and Decade views.
  const { periodCounts, cells } = useMemo(() => {
    const counts: Record<string, number> = {}
    const cells: PeriodCell[] = []
    if (mode === 'month') {
      monthActivities(view.year, view.month, counts)
    } else if (mode === 'year') {
      for (let m = 0; m < 12; m++) {
        cells.push({
          key: String(m), label: MONTH_SHORT[m], activities: monthActivities(view.year, m, counts),
          current: view.year === t.year && m === t.month, future: view.year > t.year || (view.year === t.year && m > t.month),
        })
      }
    } else {
      for (let y = decadeStart; y < decadeStart + 10; y++) {
        const yearCounts: Record<string, number> = {}
        for (let m = 0; m < 12; m++) monthActivities(y, m, yearCounts)
        for (const [id, n] of Object.entries(yearCounts)) counts[id] = (counts[id] ?? 0) + n
        cells.push({
          key: String(y), label: String(y), activities: ACTIVITIES.map((a) => a.id).filter((id) => yearCounts[id]),
          current: y === t.year, future: y > t.year,
        })
      }
    }
    return { periodCounts: counts, cells }
  }, [mode, view, decadeStart, monthActivities, t.year, t.month])

  // ⚖️ in the legend shows the average weight for the period on screen.
  const weightPrefix = mode === 'month' ? `${view.year}-${String(view.month + 1).padStart(2, '0')}` : mode === 'year' ? String(view.year) : String(decadeStart).slice(0, 3)
  const weightAvg = average([...weightsByDay(allWeights).values()].filter((r) => r.date.startsWith(weightPrefix)))
  // The popup only covers WEIGHT_START onwards, so earlier periods show the average without a link.
  const weightLinked = [...weightDays.keys()].some((d) => d.startsWith(weightPrefix))
  const periodName = mode === 'month' ? monthTitle(view.year, view.month) : mode === 'year' ? String(view.year) : `the ${decadeStart}s`

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <h1><span aria-hidden>🍃</span> Care Journal</h1>
          <p className="tagline">A little care, every day.</p>
        </div>
        {/* Editing is turned on at /post/; once on, this opens the sign-out. */}
        {editing && (
          <button className="edit-toggle is-on" onClick={() => setShowSetup(true)} title="Editing is on">
            <PenLine size={16} /> Editing
          </button>
        )}
      </header>

      <main>
        <div className="month-bar">
          <button className="icon-btn" onClick={() => go(-1)} aria-label={`Previous ${mode}`}><ChevronLeft size={22} /></button>
          <h2 className="month-title">{title}</h2>
          <button className="icon-btn" onClick={() => go(1)} aria-label={`Next ${mode}`}><ChevronRight size={22} /></button>
          <div className="bar-end">
            <div className="keto-sort view-switch" role="group" aria-label="View">
              {MODES.map(([m, label]) => (
                <button key={m} className={mode === m ? 'is-on' : ''} onClick={() => switchTo(m)} aria-pressed={mode === m}>{label}</button>
              ))}
            </div>
            <button className="btn btn-small" onClick={() => { setSlide(0); setView({ year: t.year, month: t.month }) }} disabled={onThisPeriod}>Today</button>
          </div>
        </div>

        {loadError && <p className="error banner">{loadError}</p>}
        {incomingRings && !token && (
          <div className="notice">
            <p>Your rings for {longDate(incomingRings.date)} are ready to save. Turn on editing in this browser to save them.</p>
            <div className="row-end">
              <button className="btn" onClick={() => setIncomingRings(null)}>Not now</button>
              <a className="btn btn-primary" href={`/post/${START_SEARCH}`}>Turn on editing</a>
            </div>
          </div>
        )}

        <div className={loaded ? '' : 'is-loading'}>
          {mode === 'month' ? (
            <Calendar
              year={view.year}
              month={view.month}
              today={today}
              entriesFor={entriesFor}
              hasNote={hasNote}
              onPick={setSelected}
              onSwipe={go}
              slide={slide}
            />
          ) : (
            <PeriodGrid
              kind={mode}
              cells={cells}
              onPick={(key) => (mode === 'year' ? switchTo('month', view.year, +key) : switchTo('year', +key, 0))}
              onSwipe={go}
              slide={slide}
              slideKey={title}
            />
          )}
        </div>

        <ul className="legend" aria-label="What the emojis mean">
          {/* Only what happened in the period on screen; a kind appears once it has something. */}
          {ACTIVITIES.filter((a) => (a.id === 'weight' ? weightAvg : periodCounts[a.id])).map((a) => (
            <li key={a.id}>
              <span aria-hidden>{a.emoji}</span>{' '}
              {a.link ? <a href={a.link} target="_blank" rel="noopener noreferrer">{a.label}</a>
                : a.popup && (a.id !== 'weight' || weightLinked) ? <button type="button" className="legend-link" onClick={() => setPopup(a.popup!)}>{a.label}</button>
                : a.label}{' '}
              <b>({a.id === 'weight' ? (weightAvg === undefined ? '–' : `${weightAvg.toFixed(1)} kg`) : periodCounts[a.id] ?? 0})</b>
            </li>
          ))}
        </ul>
        {popup === 'keto' && <KetoGrid onClose={() => setPopup(null)} />}
        {popup === 'sourdough' && <SourdoughGuide onClose={() => setPopup(null)} />}
        {popup === 'drinks' && <DrinksGuide days={journal.days} onClose={() => setPopup(null)} />}
        {popup === 'weight' && <WeightStats readings={weights} prefix={weightPrefix} periodName={periodName} onClose={() => setPopup(null)} />}

        {editing && (
          <button className="btn btn-primary fab" onClick={() => { setSelected(today); setEditingEntry({ id: newId(), activity: '' }) }}>
            + Add to today
          </button>
        )}
      </main>

      {selected && !editingEntry && (
        <DayView
          key={selected}
          date={selected}
          note={journal.days[selected]?.note}
          entries={entriesFor(selected)}
          editing={editing}
          busy={busy}
          photoUrl={photoUrl}
          onClose={() => setSelected(null)}
          onAdd={() => setEditingEntry({ id: newId(), activity: '' })}
          onEdit={(e) => setEditingEntry(e)}
          onDelete={(e) => deleteEntry(selected, e)}
          onHideWordle={(e) => hideWordle(selected, e)}
          onSaveNote={(n) => saveNote(selected, n)}
          onSaveWordle={(g) => saveWordle(selected, g)}
          onStep={step}
          onOpenPhoto={(photos, index) => setLightbox({ photos, index })}
        />
      )}

      {selected && editingEntry && (
        <EntryForm
          key={editingEntry.id}
          date={selected}
          initial={editingEntry}
          busy={busy}
          photoUrl={photoUrl}
          error={saveError}
          onCancel={() => { setSaveError(''); setEditingEntry(null) }}
          onSave={(draft) => saveEntry(selected, draft)}
        />
      )}

      {lightbox && <Lightbox photos={lightbox.photos} start={lightbox.index} photoUrl={photoUrl} onClose={() => setLightbox(null)} />}

      {showSetup && (
        <EditorSetup
          signedIn={editing}
          onClose={() => setShowSetup(false)}
          onToken={(tok) => { storeToken(tok); setTokenState(tok); setShowSetup(false) }}
          onSignOut={() => { storeToken(null); setTokenState(null); setShowSetup(false) }}
        />
      )}

      {toast && <Toast text={toast} />}
    </div>
  )
}

/** Shown in the browser's top layer (a popover), so it appears above open dialogs too. */
function Toast({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    try { el?.showPopover() } catch { /* older browsers: it still shows, just under dialogs */ }
    return () => { try { el?.hidePopover() } catch { /* already hidden */ } }
  }, [])
  return <div ref={ref} popover="manual" className="toast" role="status">{text}</div>
}
