import { activity, dayActivities } from './activities'
import { dateKey, monthCells } from './dates'
import type { Entry } from './types'
import { useSwipe } from './useSwipe'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MAX_EMOJI = 6

function dayEmojis(entries: Entry[]): string[] {
  return dayActivities(entries).map((id) => activity(id).emoji)
}

export function Calendar({ year, month, today, entriesFor, hasNote, onPick, onSwipe, slide }: {
  year: number
  month: number
  today: string
  entriesFor: (key: string) => Entry[]
  hasNote: (key: string) => boolean
  onPick: (key: string) => void
  /** -1 for the previous month, 1 for the next. */
  onSwipe: (delta: number) => void
  /** Which way the last month change went, for the slide-in. */
  slide: number
}) {
  const swipe = useSwipe(onSwipe)
  return (
    <div
      className="calendar"
      role="grid"
      aria-label="Journal calendar (swipe left or right to change month)"
      {...swipe}
    >
      <div className="cal-row cal-head" role="row">
        {WEEKDAYS.map((d) => <div key={d} role="columnheader" className="cal-weekday">{d}</div>)}
      </div>
      <div className={`cal-body${slide > 0 ? ' slide-next' : slide < 0 ? ' slide-prev' : ''}`} key={`${year}-${month}`}>
        {monthCells(year, month).map((day, i) => {
          if (day === null) return <div key={`blank-${i}`} className="cal-cell cal-blank" aria-hidden />
          const key = dateKey(year, month, day)
          const entries = entriesFor(key)
          const emojis = dayEmojis(entries)
          const future = key > today
          const label = `${day}${emojis.length ? ': ' + [...new Set(entries.map((e) => activity(e.activity).label))].join(', ') : ''}`
          return (
            <button
              key={key}
              role="gridcell"
              className={`cal-cell${key === today ? ' is-today' : ''}${future ? ' is-future' : ''}${emojis.length || hasNote(key) ? ' has-entries' : ''}`}
              onClick={() => onPick(key)}
              aria-label={label}
            >
              <span className="cal-num">{day}</span>
              <span className="cal-emojis" aria-hidden>
                {emojis.slice(0, MAX_EMOJI).map((e, j) => <span key={j}>{e}</span>)}
                {emojis.length > MAX_EMOJI && <span className="cal-more">+{emojis.length - MAX_EMOJI}</span>}
                {!emojis.length && hasNote(key) && <span>📝</span>}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
