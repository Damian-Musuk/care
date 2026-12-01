import type { WeightReading } from './weight'

/** The December 2026 belly-fat plan, shown on the Plan tab of the ⚖️ popup. Edit the text here. */

/** Tape at the belly button. Add a line for each new measurement. */
const WAIST: { date: string; cm: number }[] = [
  { date: '2026-12-01', cm: 110 },
]
/** Waist under half your height (about 170 cm, from the scale's BMI). */
const WAIST_TARGET_CM = 85

const TILES = [
  { big: '5 km', small: 'walk every morning, rings closed every day' },
  { big: '11:30–6', small: 'eating window, Sat to Thu' },
  { big: 'Friday', small: 'fast: water, black tea, coffee' },
  { big: 'Mon–Fri', small: 'no alcohol' },
]

const DAY = [
  { time: '7 am', emoji: '⏰', t: 'Wake', d: '' },
  { time: '', emoji: '💧', t: 'Glass of water', d: 'Several glasses through the day.' },
  { time: '', emoji: '☕️', t: 'Black tea', d: '' },
  { time: '', emoji: '🥾', t: '5 km walk', d: 'Run the last 200 m.' },
  { time: '', emoji: '🏡', t: 'Home', d: '' },
  { time: '', emoji: '💧', t: 'Glass of water', d: '' },
  { time: 'Mid-morning', emoji: '☕️', t: 'Black coffee', d: '' },
  { time: '', emoji: '🧩', t: 'Wordle', d: '' },
  { time: '', emoji: '🏋️', t: 'Workout', d: 'Go hard Mon, Wed, Fri.' },
  { time: '', emoji: '💧', t: 'Glass of water', d: '' },
  { time: '', emoji: '🚿', t: 'Shower', d: '' },
  { time: 'Late morning', emoji: '🍳', t: 'Breakfast (Break the Fast)', d: 'Protein first. Eating window runs to 6 pm.' },
  { time: '6 pm', emoji: '🌙', t: 'Kitchen closed', d: 'No food after 6 pm, Sat to Thu.' },
]

/** Index 0 = Sunday, matching Date.getDay(). */
const WEEK = [
  { day: 'Sun', emoji: '🍷', plan: 'Walk · easier workout · sourdough & alcohol allowed' },
  { day: 'Mon', emoji: '🥑', plan: 'Walk · hard workout · keto · no alcohol' },
  { day: 'Tue', emoji: '🥑', plan: 'Walk · easier workout · keto · no alcohol' },
  { day: 'Wed', emoji: '🥑', plan: 'Walk · hard workout · keto · no alcohol' },
  { day: 'Thu', emoji: '🥑', plan: 'Walk · easier workout · keto · no alcohol' },
  { day: 'Fri', emoji: '🥑', plan: 'Walk · hard workout · fasting (water, tea, coffee) · sourdough prep' },
  { day: 'Sat', emoji: '🍞🍷', plan: 'Walk · easier workout · fresh sourdough · alcohol allowed' },
]

/** Scale bands most body-composition scales use for visceral fat. */
function visceralBand(v: number) {
  if (v <= 9) return { label: 'healthy', cls: 'is-good' }
  if (v <= 14) return { label: 'elevated', cls: '' }
  return { label: 'high', cls: 'is-bad' }
}

/** The plan runs 12 weeks: scans usually show visceral fat change by then. */
const PLAN_START = new Date(2026, 11, 1)
const PLAN_WEEKS = 12

export function FitnessPlan({ readings }: { readings: WeightReading[] }) {
  const now = new Date()
  const dayNo = Math.floor((now.getTime() - PLAN_START.getTime()) / 86400000)
  const week = Math.min(PLAN_WEEKS, Math.max(1, Math.floor(dayNo / 7) + 1))
  const end = new Date(PLAN_START.getTime() + PLAN_WEEKS * 7 * 86400000)
  const pct = Math.min(100, Math.max(0, ((dayNo + 1) / (PLAN_WEEKS * 7)) * 100))
  const withVf = readings.filter((r) => r.visceralFat !== undefined)
  const start = withVf.find((r) => r.date >= '2026-12-01') ?? withVf[withVf.length - 1]
  const latest = withVf[withVf.length - 1]
  const waist0 = WAIST[0], waist = WAIST[WAIST.length - 1]
  const today = new Date().getDay()

  return (
    <div className="plan">
      <div className="plan-progress">
        <div className="plan-progress-text">
          <b>{dayNo < 0 ? 'Starts 1 Dec' : `Week ${week} of ${PLAN_WEEKS}`}</b>
          <small className="muted">1 Dec → {end.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}</small>
        </div>
        <div className="plan-bar" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Plan progress">
          <i style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="plan-tiles">
        {TILES.map((x) => <div key={x.big}><b>{x.big}</b><small>{x.small}</small></div>)}
      </div>

      <div className="plan-target">
        {latest && (
          <div>
            <small>Visceral fat</small>
            <b>
              {start && start !== latest ? <>{start.visceralFat} → </> : null}
              <span className={visceralBand(latest.visceralFat!).cls}>{latest.visceralFat}</span>
            </b>
            <small>{visceralBand(latest.visceralFat!).label} · aim for under 10</small>
          </div>
        )}
        {waist && (
          <div>
            <small>Waist</small>
            <b>{waist0 !== waist ? <>{waist0.cm} → </> : null}{waist.cm} cm</b>
            <small>aim for under {WAIST_TARGET_CM} cm</small>
          </div>
        )}
      </div>

      <h3 className="weight-h">Every day</h3>
      <ol className="plan-day">
        {DAY.map((x) => (
          <li key={x.t}>
            <small>{x.time}</small>
            <span className="plan-emoji" aria-hidden="true">{x.emoji}</span>
            <div><b>{x.t}</b>{x.d && <span className="muted"> {x.d}</span>}</div>
          </li>
        ))}
      </ol>

      <div className={`plan-fast${today === 5 ? ' is-today' : ''}`}>
        <b>💧 Fasting Friday{today === 5 ? ': today' : ''}</b>
        <span>Water, black tea and black coffee only, from 6 pm Thursday to breakfast on Saturday. It's also sourdough prep day, ready to bake Saturday morning.</span>
      </div>

      <h3 className="weight-h">The week</h3>
      <ul className="plan-week">
        {[1, 2, 3, 4, 5, 6, 0].map((i) => (
          <li key={i} className={`${i === today ? 'is-today' : ''}${i === 5 ? ' is-fast' : ''}`}>
            <b>{WEEK[i].day}</b><span>{WEEK[i].plan}</span><span aria-hidden="true">{WEEK[i].emoji}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
