import { activity } from './activities'
import { useSwipe } from './useSwipe'

export interface PeriodCell {
  key: string
  label: string
  /** Activity ids with at least one day in this month or year, in legend order. */
  activities: string[]
  current: boolean
  future: boolean
}

/** The Year view (12 months) and Decade view (10 years): each square shows the emojis that happened in it. */
export function PeriodGrid({ kind, cells, onPick, onSwipe, slide, slideKey }: {
  kind: 'year' | 'decade'
  cells: PeriodCell[]
  onPick: (key: string) => void
  onSwipe: (delta: number) => void
  slide: number
  slideKey: string
}) {
  const swipe = useSwipe(onSwipe)
  return (
    <div
      className={`period period-${kind}`}
      aria-label={`${kind === 'year' ? 'Months' : 'Years'} (swipe left or right to change ${kind})`}
      {...swipe}
    >
      <div className={`period-grid${slide > 0 ? ' slide-next' : slide < 0 ? ' slide-prev' : ''}`} key={slideKey}>
        {cells.map((c) => (
          <button
            key={c.key}
            className={`period-cell${c.current ? ' is-current' : ''}${c.future ? ' is-future' : ''}`}
            onClick={() => onPick(c.key)}
            aria-label={`${c.label}${c.activities.length ? ': ' + c.activities.map((id) => activity(id).label).join(', ') : ''}`}
          >
            <span className="period-label">{c.label}</span>
            <span className="period-emojis" aria-hidden>
              {c.activities.map((id) => <span key={id}>{activity(id).emoji}</span>)}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
