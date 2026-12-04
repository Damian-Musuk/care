import { CloseButton } from './CloseButton'
import { KetoRecipes } from './KetoRecipes'
import { DRINK_TIP, KETO_DRINKS, type Level } from './ketoDrinks'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

interface Food { emoji: string; name: string; level: Level }

const yes = (emoji: string, name: string): Food => ({ emoji, name, level: 'yes' })
const some = (emoji: string, name: string): Food => ({ emoji, name, level: 'some' })
const no = (emoji: string, name: string): Food => ({ emoji, name, level: 'no' })

/** Green and orange foods are always shown. */
const ALLOWED: Food[] = [
  yes('🥑', 'Avocado'), yes('🥩', 'Red meat'), yes('🍗', 'Chicken'), yes('🥓', 'Bacon'),
  yes('🥚', 'Eggs'), yes('🐟', 'Fish'), yes('🧀', 'Cheese'), yes('🧈', 'Butter & cream'), yes('🥦', 'Broccoli & Cauliflower'),
  yes('🥬', 'Leafy greens'), yes('🫒', 'Olives & olive oil'), yes('🍄', 'Mushrooms'),
  yes('🥥', 'Coconut'), yes('🫑', 'Capsicum'), yes('🥗', 'Salad'), yes('🌶️', 'Chilli & spices'),
  yes('🍋', 'Lemon & lime'), yes('🍯', 'Monk fruit, stevia & sugar-free syrups'),
  // Nuts: a handful (about 30 g) a day.
  yes('🌰', 'Almonds, walnuts & Brazil nuts'),
  // Berries: a small handful.
  yes('🍓', 'Strawberries, raspberries & blackberries'),
]
const MODERATION: Food[] = [
  some('🥜', 'Peanuts & pistachios'), some('🫐', 'Blueberries'), some('🍅', 'Tomato'),
  some('🧅', 'Onion & garlic'), some('🥕', 'Carrot'), some('🍫', 'Dark chocolate'),
  some('🌭', 'Sausages'), some('🍯', 'Xylitol, Splenda & maltitol'),
]
/** Red foods fill the leftover squares, most familiar first. Drinks live on the Drinks tab (ketoDrinks.ts). */
const NOT_ALLOWED: Food[] = [
  no('🍞', 'Bread'), no('🌰', 'Cashews'),
  no('🍯', 'Honey, sugar, maple syrup & agave'), no('🍝', 'Pasta'), no('🍚', 'Rice'), no('🥔', 'Potato'),
  no('🍌', 'Banana'), no('🍰', 'Cakes'),
  no('🍕', 'Pizza'), no('🍟', 'Chips'), no('🍎', 'Apples & pears'), no('🍬', 'Lollies'),
  no('🍩', 'Doughnuts'), no('🍪', 'Biscuits'), no('🍦', 'Ice cream'),
  no('🥐', 'Pastries'), no('🍔', 'Burgers'), no('🍇', 'Grapes'), no('🍊', 'Oranges'),
  no('🥣', 'Cereal & oats'), no('🌽', 'Corn'), no('🍠', 'Sweet potato'),
  no('🥞', 'Pancakes & waffles'), no('🍜', 'Noodles'), no('🥧', 'Pies'), no('🍍', 'Pineapple'),
  no('🥭', 'Mango'), no('🍉', 'Melons'), no('🫘', 'Beans & lentils'), no('🍿', 'Popcorn'),
  no('🌮', 'Tacos & wraps'), no('🥨', 'Pretzels & crackers'), no('🍣', 'Sushi'), no('🥟', 'Dumplings'),
  no('🍑', 'Stone fruit'), no('🍮', 'Custard & desserts'),
  no('🍤', 'Battered food'), no('🍙', 'Rice crackers'), no('🥖', 'Baguette'), no('🫓', 'Flatbread'),
]

const ORDER: Record<Level, number> = { yes: 0, some: 1, no: 2 }
const MUST = ALLOWED.length + MODERATION.length

/** Columns × rows that fill the box with near-square cells and at least `MUST` squares (largest cells win). */
function layout(w: number, h: number) {
  let best = { cols: 1, rows: MUST }
  let bestCount = Infinity
  for (let cols = 2; cols <= 24; cols++) {
    const rows = Math.max(1, Math.round(h / (w / cols)))
    const count = cols * rows
    if (count >= MUST && count < bestCount) { best = { cols, rows }; bestCount = count }
  }
  return best
}

/** With no onClose it is a page of its own (/keto/, to share): no close button, Esc does nothing. */
export function KetoGrid({ onClose }: { onClose?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const [sort, setSort] = useState<'az' | 'colour'>('colour')
  const [tab, setTab] = useState<'foods' | 'drinks' | 'recipes'>('foods')
  const [size, setSize] = useState({ w: 0, h: 0 })

  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    return () => dialog.close()
  }, [])

  useLayoutEffect(() => {
    const el = gridRef.current!
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { cols, rows } = size.w ? layout(size.w, size.h) : { cols: 1, rows: 1 }
  const foods = useMemo(() => {
    if (!size.w) return []
    const list = [...ALLOWED, ...MODERATION, ...NOT_ALLOWED.slice(0, cols * rows - MUST)]
    return list.sort((a, b) =>
      (sort === 'colour' ? ORDER[a.level] - ORDER[b.level] : 0) || a.name.localeCompare(b.name))
  }, [cols, rows, sort, size.w])
  const drinks = useMemo(() => [...KETO_DRINKS].sort((a, b) =>
    (sort === 'colour' ? ORDER[a.level] - ORDER[b.level] : 0) || a.name.localeCompare(b.name)), [sort])

  return (
    <dialog ref={ref} className="keto" onCancel={(e) => { e.preventDefault(); onClose?.() }} aria-label="Keto">
      <header className="keto-head">
        <h2><span aria-hidden>🥑</span> Keto</h2>
        <div className="keto-sort keto-tabs" role="group" aria-label="Show">
          <button className={tab === 'foods' ? 'is-on' : ''} aria-pressed={tab === 'foods'} onClick={() => setTab('foods')}>Foods</button>
          <button className={tab === 'drinks' ? 'is-on' : ''} aria-pressed={tab === 'drinks'} onClick={() => setTab('drinks')}>Drinks</button>
          <button className={tab === 'recipes' ? 'is-on' : ''} aria-pressed={tab === 'recipes'} onClick={() => setTab('recipes')}>Recipes</button>
        </div>
        {tab !== 'recipes' && <>
          <div className="keto-key" aria-hidden>
            <i className="k-yes" /> Yes <i className="k-some" /> Moderation <i className="k-no" /> No
          </div>
          <div className="keto-sort" role="group" aria-label="Sort">
            <button className={sort === 'az' ? 'is-on' : ''} onClick={() => setSort('az')}>A→Z</button>
            <button className={sort === 'colour' ? 'is-on' : ''} onClick={() => setSort('colour')}>Colour</button>
          </div>
        </>}
        {onClose && <CloseButton onClick={onClose} className="keto-close" />}
      </header>
      {tab === 'recipes' && <KetoRecipes />}
      {tab === 'drinks' && (
        <div className="kd-body">
          <p className="kd-tip"><span aria-hidden>🍽️</span> {DRINK_TIP}</p>
          <ul className="kd-grid">
            {drinks.map((x) => (
              <li key={x.name} className={`kd-cell k-${x.level}`}>
                <span className="kd-emoji" aria-hidden>{x.emoji}</span>
                <div>
                  <h3>{x.name}</h3>
                  <p>{x.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div
        ref={gridRef}
        hidden={tab !== 'foods'}
        className="keto-grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}
      >
        {foods.map((f) => (
          <div key={f.name} className={`keto-cell k-${f.level}`} title={f.name}>
            <span className="keto-emoji" aria-hidden>{f.emoji}</span>
            <span className="keto-name">{f.name}</span>
          </div>
        ))}
      </div>
    </dialog>
  )
}
