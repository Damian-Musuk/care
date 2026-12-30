import { Heart } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MAINS, RECIPES, type Main } from './ketoRecipeData'

const FAV_KEY = 'care.recipeFavourites'

function loadFavs(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]') as string[]) } catch { return new Set() }
}

/** The Recipes tab of the 🥑 popup, styled like the Drinks guide. */
export function KetoRecipes() {
  const [main, setMain] = useState<Main | 'All'>('All')
  const [favOnly, setFavOnly] = useState(false)
  const [favs, setFavs] = useState(loadFavs)

  const toggleFav = (name: string) => setFavs((prev) => {
    const next = new Set(prev)
    if (next.has(name)) next.delete(name); else next.add(name)
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...next])) } catch { /* private mode: just not saved */ }
    return next
  })

  const shown = useMemo(() => RECIPES
    .filter((r) => (!favOnly || favs.has(r.name)) && (main === 'All' || r.main === main))
    .sort((a, b) => MAINS.indexOf(a.main) - MAINS.indexOf(b.main) || a.name.localeCompare(b.name)),
  [main, favOnly, favs])

  return (
    <>
      <div className="dr-filters">
        <button className={`dr-chip dr-fav ${favOnly ? 'is-on' : ''}`} onClick={() => setFavOnly(!favOnly)} aria-pressed={favOnly}>
          <span aria-hidden>❤️</span> Favourites{favs.size ? ` (${favs.size})` : ''}
        </button>
        <span className="dr-sep" aria-hidden />
        {(['All', ...MAINS] as const).map((m) => (
          <button key={m} className={`dr-chip m-${m.toLowerCase()} ${main === m ? 'is-on' : ''}`} onClick={() => setMain(m)} aria-pressed={main === m}>
            {m}
          </button>
        ))}
      </div>

      <div className="dr-body">
        {shown.length === 0 ? (
          <p className="dr-empty">{favOnly && !favs.size ? 'Tap the ♡ on a recipe to save it as a favourite.' : 'Nothing matches those filters.'}</p>
        ) : (
          <ul className="dr-grid rc-grid">
            {shown.map((r) => {
              const fav = favs.has(r.name)
              return (
                <li key={r.name} className={`dr-card m-${r.main.toLowerCase()}`}>
                  <div className="dr-top">
                    <span className="dr-emoji" aria-hidden>{r.emoji}</span>
                    <div className="dr-title">
                      <h3>{r.name}</h3>
                      <div className="dr-tags">
                        <span className="dr-base">{r.main}</span>
                        <span className="rc-when">{r.when}</span>
                      </div>
                    </div>
                    <button className={`dr-heart ${fav ? 'is-on' : ''}`} onClick={() => toggleFav(r.name)}
                      aria-label={fav ? `Remove ${r.name} from favourites` : `Add ${r.name} to favourites`} aria-pressed={fav}>
                      <Heart size={22} fill={fav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <p className="rc-meta">{r.time} · serves {r.serves} · protein {r.protein}</p>
                  <p className="dr-recipe">{r.ingredients.join(' · ')}</p>
                  <ol className="rc-steps">{r.steps.map((x) => <li key={x}>{x}</li>)}</ol>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </>
  )
}
