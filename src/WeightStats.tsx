import { useMemo, useState } from 'react'
import { FitnessPlan } from './FitnessPlan'
import { Modal } from './Modal'
import { average, change, kg, weightsByDay, type WeightReading } from './weight'

type Better = 'down' | 'up' | null
const STATS: { key: keyof WeightReading; label: string; unit: string; digits: number; better: Better }[] = [
  { key: 'weightKg', label: 'Weight', unit: ' kg', digits: 1, better: 'down' },
  { key: 'bmi', label: 'BMI', unit: '', digits: 1, better: 'down' },
  { key: 'bodyFatPct', label: 'Body fat', unit: '%', digits: 1, better: 'down' },
  { key: 'subcutaneousFatPct', label: 'Subcutaneous fat', unit: '%', digits: 1, better: 'down' },
  { key: 'visceralFat', label: 'Visceral fat', unit: '', digits: 0, better: 'down' },
  { key: 'musclePct', label: 'Muscle', unit: '%', digits: 1, better: 'up' },
  { key: 'bodyWaterPct', label: 'Body water', unit: '%', digits: 1, better: 'up' },
  { key: 'proteinPct', label: 'Protein', unit: '%', digits: 1, better: 'up' },
  { key: 'boneMassKg', label: 'Bone mass', unit: ' kg', digits: 1, better: null },
  { key: 'bmrKcal', label: 'BMR', unit: ' kcal', digits: 0, better: null },
  { key: 'metabolicAge', label: 'Metabolic age', unit: '', digits: 0, better: 'down' },
]

function shortDate(date: string) {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' })
}

function dayMonth(date: string) {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })
}

function tone(diff: number, better: Better, digits: number) {
  if (!better || +diff.toFixed(digits) === 0) return ''
  return (diff < 0) === (better === 'down') ? 'is-good' : 'is-bad'
}

/** The ⚖️ popup: weight progress for the month (or year, or decade) on screen. */
export function WeightStats({ readings, prefix, periodName, onClose }: {
  /** Every weigh-in, sorted by date. */
  readings: WeightReading[]
  /** Date prefix of the period on screen: "2026-11", "2026" or "202". */
  prefix: string
  /** "November 2026", "2026", "the 2020s". */
  periodName: string
  onClose: () => void
}) {
  const days = useMemo(() => [...weightsByDay(readings.filter((r) => r.date.startsWith(prefix))).values()], [readings, prefix])
  const all = useMemo(() => [...weightsByDay(readings).values()], [readings])
  const first = days[0], last = days[days.length - 1]
  const avg = average(days)
  const lowest = days.reduce<WeightReading | undefined>((m, r) => (!m || r.weightKg < m.weightKg ? r : m), undefined)
  const highest = days.reduce<WeightReading | undefined>((m, r) => (!m || r.weightKg > m.weightKg ? r : m), undefined)
  const sinceStart = all.length > 1 && last ? last.weightKg - all[0].weightKg : undefined
  const months = useMemo(() => {
    const byMonth = new Map<string, WeightReading[]>()
    for (const r of all) byMonth.set(r.date.slice(0, 7), [...(byMonth.get(r.date.slice(0, 7)) ?? []), r])
    return [...byMonth].map(([m, rs]) => ({ month: m, avg: average(rs)!, count: rs.length }))
  }, [all])
  const [tab, setTab] = useState<'plan' | 'weight'>('plan')

  return (
    <Modal title={<>⚖️ {tab === 'plan' ? 'Plan' : 'Weight'} · {periodName}</>} onClose={onClose} className="weight-modal">
      <div className="keto-sort weight-tabs" role="group" aria-label="Show">
        <button className={tab === 'plan' ? 'is-on' : ''} aria-pressed={tab === 'plan'} onClick={() => setTab('plan')}>Plan</button>
        <button className={tab === 'weight' ? 'is-on' : ''} aria-pressed={tab === 'weight'} onClick={() => setTab('weight')}>Weight</button>
      </div>
      {tab === 'plan' ? <FitnessPlan readings={readings} /> : !days.length ? (
        <p className="muted empty">
          No weigh-ins in {periodName}.
          {all.length > 0 && <> Latest: {kg(all[all.length - 1].weightKg)} on {shortDate(all[all.length - 1].date)}.</>}
        </p>
      ) : (
        <>
          <div className="weight-tiles">
            <div><small>Average</small><b>{kg(avg!)}</b></div>
            <div><small>Latest</small><b>{kg(last.weightKg)}</b></div>
            <div>
              <small>Change</small>
              <b className={tone(last.weightKg - first.weightKg, 'down', 1)}>{days.length > 1 ? change(last.weightKg - first.weightKg) : '–'}</b>
            </div>
          </div>

          {days.length > 1 && <WeightChart days={days} avg={avg!} />}

          <p className="weight-facts">
            {days.length} weigh-in{days.length === 1 ? '' : 's'} · lowest {kg(lowest!.weightKg)} ({shortDate(lowest!.date)})
            · highest {kg(highest!.weightKg)} ({shortDate(highest!.date)})
            {sinceStart !== undefined && <> · <span className={tone(sinceStart, 'down', 1)}>{change(sinceStart)}</span> since the first weigh-in ({shortDate(all[0].date)})</>}
          </p>

          <h3 className="weight-h">Body stats</h3>
          <table className="weight-table">
            <thead><tr><th></th><th>{dayMonth(first.date)}</th>{days.length > 1 && <><th>{dayMonth(last.date)}</th><th>Change</th></>}</tr></thead>
            <tbody>
              {STATS.filter((s) => last[s.key] !== undefined).map((s) => {
                const a = first[s.key] as number | undefined, b = last[s.key] as number
                const diff = a === undefined ? undefined : b - a
                return (
                  <tr key={s.key}>
                    <th>{s.label}</th>
                    <td>{a === undefined ? '–' : `${a.toFixed(s.digits)}${s.unit}`}</td>
                    {days.length > 1 && <>
                      <td>{b.toFixed(s.digits)}{s.unit}</td>
                      <td className={diff === undefined ? '' : tone(diff, s.better, s.digits)}>{diff === undefined ? '–' : change(diff, s.unit, s.digits)}</td>
                    </>}
                  </tr>
                )
              })}
            </tbody>
          </table>

          <h3 className="weight-h">Monthly averages</h3>
          <ul className="weight-list">
            {[...months].reverse().map((m, i, list) => {
              const prev = list[i + 1]
              const [y, mo] = m.month.split('-').map(Number)
              return (
                <li key={m.month}>
                  <span>{new Date(y, mo - 1, 1).toLocaleDateString('en-AU', { month: 'long', year: 'numeric' })} <small className="muted">({m.count})</small></span>
                  <b>{kg(m.avg)}</b>
                  <small className={prev ? tone(m.avg - prev.avg, 'down', 1) : ''}>{prev ? change(m.avg - prev.avg) : ''}</small>
                </li>
              )
            })}
          </ul>

          <h3 className="weight-h">Weigh-ins</h3>
          <ul className="weight-list">
            {[...days].reverse().map((r, i, list) => {
              const prev = list[i + 1]
              return (
                <li key={r.date}>
                  <span>{shortDate(r.date)}</span>
                  <b>{kg(r.weightKg)}</b>
                  <small className={prev ? tone(r.weightKg - prev.weightKg, 'down', 1) : ''}>{prev ? change(r.weightKg - prev.weightKg) : ''}</small>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Modal>
  )
}

function WeightChart({ days, avg }: { days: WeightReading[]; avg: number }) {
  const W = 320, H = 140, L = 34, R = 8, T = 10, B = 22
  const ws = days.map((d) => d.weightKg)
  let lo = Math.min(...ws), hi = Math.max(...ws)
  // At least a 2 kg window so small day-to-day wobbles don't look like big swings.
  const pad = Math.max(0, 2 - (hi - lo)) / 2 + 0.2
  lo = Math.floor((lo - pad) * 2) / 2; hi = Math.ceil((hi + pad) * 2) / 2
  const t0 = new Date(days[0].date).getTime(), t1 = new Date(days[days.length - 1].date).getTime()
  const x = (d: string) => L + ((new Date(d).getTime() - t0) / Math.max(1, t1 - t0)) * (W - L - R)
  const y = (w: number) => T + (1 - (w - lo) / (hi - lo)) * (H - T - B)
  const points = days.map((d) => `${x(d.date).toFixed(1)},${y(d.weightKg).toFixed(1)}`).join(' ')
  return (
    <svg className="weight-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Weight from ${kg(days[0].weightKg)} to ${kg(days[days.length - 1].weightKg)}`}>
      {[hi, (hi + lo) / 2, lo].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="grid" />
          <text x={L - 5} y={y(v) + 3.5} textAnchor="end">{v.toFixed(1)}</text>
        </g>
      ))}
      <line x1={L} x2={W - R} y1={y(avg)} y2={y(avg)} className="avg" />
      <polyline points={points} className="line" />
      {days.map((d) => <circle key={d.date} cx={x(d.date)} cy={y(d.weightKg)} r={3} className="dot" />)}
      <text x={L} y={H - 6}>{shortDate(days[0].date)}</text>
      <text x={W - R} y={H - 6} textAnchor="end">{shortDate(days[days.length - 1].date)}</text>
    </svg>
  )
}
