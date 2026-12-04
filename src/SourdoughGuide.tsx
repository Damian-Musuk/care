import { CloseButton } from './CloseButton'
import { useEffect, useRef, useState } from 'react'

interface Step {
  emoji: string
  title: string
  /** Minutes after the start time. */
  at: number
  /** How long the step takes, for the label. */
  takes: string
  text: string
  tip?: string
  /** Hands-on step (true) or waiting (false). */
  active: boolean
  /** Photos in public/guides/sourdough/. */
  photos?: { src: string; alt: string }[]
}

const PHOTO_DIR = '/guides/sourdough/'

const H = 60
const STEPS: Step[] = [
  { emoji: '🫙', title: 'Wake up Mavis', at: 0, takes: '2 min', active: true,
    text: 'Take the jar of starter (about 300 ml) out of the fridge after its week in there and give it a good stir.' },
  { emoji: '🥄', title: 'Split and feed', at: 5, takes: '5 min', active: true,
    text: 'Divide it in two, about 150 ml each: one half stays in the jar and the other goes in the mixing bowl. Add ½ cup (125 ml) flour and ½ cup (125 ml) water to each and stir until smooth.',
    tip: 'Half a cup of flour only weighs about 65 g, so cup-measured she comes out runny. With the scale out, 100 g flour and 100 g water each makes a thicker starter that rises higher.',
    photos: [
      { src: 'flour-and-half-cup.jpg', alt: 'Bag of Caputo 00 flour beside a half-cup measure and a measuring jug' },
      { src: 'split-jar-and-bowl.jpg', alt: 'Starter split between the tall jar and a glass bowl on the kitchen scale' },
    ] },
  { emoji: '🫧', title: 'Cover both', at: 10, takes: '1 min', active: true,
    text: 'Screw the lid on the jar, then back it off a quarter turn so the gas can escape. A stretch lid on the bowl is fine. Covering just stops them drying out.',
    photos: [{ src: 'covered-jar-and-bowl.jpg', alt: 'Jar with its lid on and a rubber band marking the level, next to the bowl under a stretch lid' }] },
  { emoji: '🧊', title: 'Mavis back in the fridge', at: 2 * H, takes: 'after 1–2 hrs out', active: false,
    text: 'Leave the jar on the bench for an hour or two so the fresh feed gets going, then put her back in the fridge until next week. The bowl stays out on the bench.',
    tip: 'Mix the dough once the bowl is bubbly and about doubled. In a warm Perth kitchen that is usually late morning or early afternoon.' },
  { emoji: '🥣', title: 'Mix flour and water', at: 5 * H, takes: 'rest 1 hr', active: true,
    text: 'Stir 500 g bread flour and 350 g warm water until there are no dry bits. Cover and rest. This is the autolyse, and it makes the dough stretchy.',
    tip: 'Get the kit out first: mixer bowl, the bowl of starter on the scale, flour, Danish whisk, spatula, half-cup measure, dough scraper and a banneton for each loaf.',
    photos: [{ src: 'kit-laid-out.jpg', alt: 'Kit laid out for mixing: mixer bowl, glass bowl on the scale, two bannetons, 00 flour, Danish whisk, spatula, half-cup measure and dough scraper' }] },
  { emoji: '🧂', title: 'Add starter and salt', at: 6 * H, takes: '5 min', active: true,
    text: 'Add 100 g of the bubbly starter, 10 g salt and the last 25 g water. Squeeze it through with a wet hand until it all comes together.' },
  { emoji: '🙌', title: 'Stretch and folds', at: 6.5 * H, takes: '4 sets, 30 min apart', active: true,
    text: 'With a wet hand, lift one side of the dough up and fold it over. Turn the bowl and repeat 4 times. Do a set every 30 minutes, 4 sets in all.',
    tip: 'The dough gets smoother and stronger with every set.' },
  { emoji: '⏳', title: 'Bulk rise', at: 8 * H, takes: '3–4 hrs more', active: false,
    text: 'Cover and leave it. It is done when it has grown about 50%, has bubbles on the top and sides, and jiggles when you shake the bowl.',
    tip: 'Warm kitchen (26 °C) = faster. Cool kitchen = slower. Watch the dough, not the clock.' },
  { emoji: '⚪', title: 'Pre-shape', at: 11.5 * H, takes: 'rest 20–30 min', active: true,
    text: 'Tip the dough onto an unfloured bench and tuck it into a loose ball with a scraper. Leave it uncovered to relax.' },
  { emoji: '🧺', title: 'Final shape', at: 12 * H, takes: '5 min', active: true,
    text: 'Flour the top, flip it, fold it into a tight ball or log and drop it seam-side up into a floured banneton or a bowl lined with a floured tea towel.',
    tip: 'Rice flour stops it sticking.' },
  { emoji: '🧊', title: 'Overnight in the fridge', at: 12.25 * H, takes: '12–16 hrs', active: false,
    text: 'Cover with a bag or shower cap and put it in the fridge. The cold slow rise builds flavour and makes it easy to score.' },
  { emoji: '🔥', title: 'Heat the oven', at: 25 * H, takes: '45–60 min', active: false,
    text: 'Put the Dutch oven (with its lid) in the oven and heat to 250 °C.' },
  { emoji: '🔪', title: 'Score', at: 26 * H, takes: '1 min', active: true,
    text: 'Straight from the fridge, turn the dough onto baking paper. Make one confident slash about 1 cm deep with a razor or very sharp knife.' },
  { emoji: '🍲', title: 'Bake, lid on', at: 26 * H, takes: '20 min', active: false,
    text: 'Lower it in on the paper, put the lid on and bake 20 minutes at 250 °C. The trapped steam lets it rise and open up.' },
  { emoji: '🍞', title: 'Bake, lid off', at: 26 * H + 20, takes: '20–25 min', active: false,
    text: 'Take the lid off, drop to 230 °C and bake until deep golden brown. It should sound hollow when you knock the bottom.',
    tip: 'Darker crust = more flavour. Inside should reach 96 °C.' },
  { emoji: '🌬️', title: 'Cool', at: 26 * H + 45, takes: 'at least 1 hr', active: false,
    text: 'Cool on a rack. It is still cooking inside, so cutting it early makes it gummy. Hard, but worth the wait!' },
]

const INGREDIENTS: [string, string, string][] = [
  ['🌾', '500 g', 'Bread flour'],
  ['💧', '375 g', 'Warm water'],
  ['🫙', '100 g', 'Active starter'],
  ['🧂', '10 g', 'Salt'],
]

function timeLabel(start: Date, minutes: number) {
  const d = new Date(start.getTime() + minutes * 60_000)
  const day = Math.floor((d.getTime() - new Date(start).setHours(0, 0, 0, 0)) / 86_400_000) + 1
  return { day, time: d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }
}

/** With no onClose it is a page of its own (/sourdough/, to share): no close button, Esc does nothing. */
export function SourdoughGuide({ onClose }: { onClose?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [startTime, setStartTime] = useState('08:00')

  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    // Focus the popup itself, not a control: phones would pop the time picker or ring the close button.
    dialog.focus()
    return () => dialog.close()
  }, [])

  const [hh, mm] = startTime.split(':').map(Number)
  const start = new Date()
  start.setHours(hh || 0, mm || 0, 0, 0)

  return (
    <dialog ref={ref} tabIndex={-1} className="fullpop sd" onCancel={(e) => { e.preventDefault(); onClose?.() }} aria-label="How to make sourdough">
      <header className="keto-head sd-head">
        <h2><span aria-hidden>🍞</span> Sourdough</h2>
        <label className="sd-start">
          Start
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        </label>
        {onClose && <CloseButton onClick={onClose} className="keto-close" />}
      </header>

      <div className="sd-body">
        <section className="sd-top">
          <ul className="sd-ingredients" aria-label="Ingredients">
            {INGREDIENTS.map(([e, amt, name]) => (
              <li key={name}><span className="sd-ing-emoji" aria-hidden>{e}</span><span><b>{amt}</b> {name}</span></li>
            ))}
          </ul>
          <p className="sd-summary">
            About 26 hours start to finish, but only about 30 minutes of it is hands-on.
            <span className="sd-key"><i className="is-active" /> Hands-on <i /> Waiting</span>
          </p>
        </section>

        <ol className="sd-steps">
          {STEPS.map((s, i) => {
            const t = timeLabel(start, s.at)
            const prev = i > 0 ? timeLabel(start, STEPS[i - 1].at) : null
            return (
              <li key={s.title} className={s.active ? 'is-active' : ''}>
                {(!prev || prev.day !== t.day) && <div className="sd-day">Day {t.day}</div>}
                <div className="sd-step">
                  <div className="sd-pic" aria-hidden>{s.emoji}</div>
                  <div className="sd-text">
                    <div className="sd-when"><b>{t.time}</b> · {s.takes}</div>
                    <h3>{i + 1}. {s.title}</h3>
                    <p>{s.text}</p>
                    {s.tip && <p className="sd-tip">💡 {s.tip}</p>}
                    {s.photos && (
                      <div className="sd-photos">
                        {s.photos.map((p) => (
                          <a key={p.src} href={PHOTO_DIR + p.src} target="_blank" rel="noreferrer">
                            <img src={PHOTO_DIR + p.src} alt={p.alt} loading="lazy" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </dialog>
  )
}
