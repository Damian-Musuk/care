import type { WeightReading } from './weight'

/** The December 2026 belly-fat plan, shown on the Plan tab of the ⚖️ popup. Edit the text here. */

const TILES = [
  { big: '5 km', small: 'morning walk, every day' },
  { big: '3 × 30', small: 'heavy sessions Mon · Wed · Fri' },
  { big: 'VR', small: 'cardio Tue · Thu · Sat' },
  { big: '7.5 h', small: 'sleep 11:30 pm – 7:00 am' },
]

const MORNING = [
  { t: 'Phone stays down', d: 'No email, news or socials for 20–30 min.' },
  { t: 'Water first', d: 'A big glass, lemon if you like.' },
  { t: 'Morning walk', d: 'Your 5 km, outside in daylight. Brisk for part of it.' },
  { t: 'Then coffee', d: 'After water and light, not instead of them.' },
  { t: 'Protein first', d: 'Whenever you break your fast, lead with protein.' },
]

/** Index 0 = Sunday, matching Date.getDay(). */
const WEEK = [
  { day: 'Sun', plan: 'Morning walk only (rest day)' },
  { day: 'Mon', plan: 'Walk → Heavy 30 → protein meal with sourdough' },
  { day: 'Tue', plan: 'Walk · 16:8 fast · VR cardio in eating window' },
  { day: 'Wed', plan: 'Walk → Heavy 30 → protein meal with sourdough' },
  { day: 'Thu', plan: 'Walk · 16:8 fast · VR cardio in eating window' },
  { day: 'Fri', plan: 'Walk → Heavy 30 → protein meal with sourdough' },
  { day: 'Sat', plan: 'Walk · 16:8 fast · VR cardio in eating window' },
]

const MOVE = [
  { t: '5 km morning walk, daily', d: 'Make part of it brisk: you can talk, but not sing. Hills count double.' },
  { t: 'Heavy 30: Mon · Wed · Fri mornings', d: 'Straight after the walk, before the heat. Trampoline warm-up, 20 min circuit (pull-ups, push-ups, 10 kg goblet squats, rows, sit-ups), trampoline bursts.' },
  { t: 'VR cardio: Tue · Thu · Sat', d: '20–30 min in the aircon: Thrill of the Fight, Beat Saber, FitXR or Les Mills XR Bodycombat. Finish by 10:30 pm.' },
  { t: 'Walk after meals', d: '10 minutes after your biggest meal blunts the sugar spike.' },
  { t: 'Break up sitting', d: 'Up and moving every 30–60 minutes.' },
]

const EAT = [
  { t: 'Protein every meal', d: 'Aim for 25–30 g+: eggs, meat, fish, Greek yoghurt.' },
  { t: 'Sourdough on training days', d: '1–2 slices (wholegrain or rye) after Mon/Wed/Fri sessions, with eggs, meat or avocado. Not on its own.' },
  { t: 'Fibre at every meal', d: 'Leafy and low-carb veg, avocado, nuts, seeds.' },
  { t: 'Fast on non-lifting days', d: '16:8 on Tue/Thu/weekends, with VR inside your eating window. Eat before Heavy 30.' },
  { t: 'Alcohol & liquid sugar', d: 'Set dry days. No juice or soft drinks. At parties, alternate with water.' },
]

const LADDER = [
  { k: 'Week 1 · 1–7', t: 'Lock in the basics', d: 'First Heavy 30s: 2 rounds, find your rep counts. Measure your waist.' },
  { k: 'Week 2 · 8–14', t: 'Add effort', d: '3 rounds. Make 1–2 km of each walk brisk or hilly.' },
  { k: 'Week 3 · 15–21', t: 'Add load', d: 'Slow the lowering, add reps or a second weight. Note your best set.' },
  { k: 'Week 4 · 22–31', t: 'Hold the line', d: 'Christmas: keep Mon/Wed/Fri, walk after big meals, 7 am wake-up.' },
]

/** Scale bands most body-composition scales use for visceral fat. */
function visceralBand(v: number) {
  if (v <= 9) return { label: 'healthy', cls: 'is-good' }
  if (v <= 14) return { label: 'elevated', cls: '' }
  return { label: 'high', cls: 'is-bad' }
}

export function FitnessPlan({ readings }: { readings: WeightReading[] }) {
  const withVf = readings.filter((r) => r.visceralFat !== undefined)
  const start = withVf.find((r) => r.date >= '2026-12-01') ?? withVf[withVf.length - 1]
  const latest = withVf[withVf.length - 1]
  const today = new Date().getDay()

  return (
    <div className="plan">
      <p className="plan-lede">December belly-fat reset: target visceral fat with small daily habits, stacked and repeated.</p>

      <div className="plan-tiles">
        {TILES.map((x) => <div key={x.big}><b>{x.big}</b><small>{x.small}</small></div>)}
      </div>

      {latest && (
        <div className="plan-target">
          <div>
            <small>Visceral fat</small>
            <b>
              {start && start !== latest ? <>{start.visceralFat} → </> : null}
              <span className={visceralBand(latest.visceralFat!).cls}>{latest.visceralFat}</span>
            </b>
            <small>{visceralBand(latest.visceralFat!).label} · aim for under 10</small>
          </div>
          <div>
            <small>Waist</small>
            <b>&lt; ½ height</b>
            <small>tape at the belly button, 1 Dec and 31 Dec</small>
          </div>
        </div>
      )}

      <h3 className="weight-h">The first 30 minutes</h3>
      <ol className="plan-steps">
        {MORNING.map((m) => <li key={m.t}><b>{m.t}</b> <span className="muted">{m.d}</span></li>)}
      </ol>

      <h3 className="weight-h">The week</h3>
      <ul className="plan-week">
        {[1, 2, 3, 4, 5, 6, 0].map((i) => (
          <li key={i} className={i === today ? 'is-today' : ''}>
            <b>{WEEK[i].day}</b><span>{WEEK[i].plan}</span>
          </li>
        ))}
      </ul>

      <h3 className="weight-h">Move</h3>
      <PlanList items={MOVE} />

      <h3 className="weight-h">Eat &amp; drink: low-carb + sourdough</h3>
      <PlanList items={EAT} />

      <h3 className="weight-h">Level up each week</h3>
      <div className="plan-ladder">
        {LADDER.map((w) => (
          <div key={w.k}><small>{w.k}</small><b>{w.t}</b><span className="muted">{w.d}</span></div>
        ))}
      </div>

      <p className="plan-foot muted">
        All six doctors agreed: lower stress, sleep consistently, protein at every meal, cut sugar, junk and alcohol,
        move all day, and be patient. Scans show change at 12–16 weeks; clothes loosen first.
      </p>
    </div>
  )
}

function PlanList({ items }: { items: { t: string; d: string }[] }) {
  return (
    <ul className="plan-list">
      {items.map((x) => <li key={x.t}><b>{x.t}</b><span className="muted">{x.d}</span></li>)}
    </ul>
  )
}
