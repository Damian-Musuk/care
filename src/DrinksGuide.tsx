import { Heart, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

type Base = 'Whisky' | 'Gin' | 'Vodka' | 'Rum' | 'Tequila' | 'Other'
interface Drink { name: string; emoji: string; base: Base; keto: boolean; recipe: string; method: string }

const d = (name: string, emoji: string, base: Base, keto: boolean, recipe: string, method: string): Drink =>
  ({ name, emoji, base, keto, recipe, method })

const DRINKS: Drink[] = [
  // Whisky
  d('Whisky on the rocks', '🥃', 'Whisky', true, '60 ml whisky · big ice cube', 'Pour over one large cube and let it chill for a minute.'),
  d('Whisky Highball', '🧊', 'Whisky', true, '45 ml whisky · 120 ml soda water · lemon twist', 'Tall glass full of ice. Add whisky, top with soda, stir once.'),
  d('Old Fashioned', '🥃', 'Whisky', false, '60 ml bourbon · 1 sugar cube · 2 dashes Angostura · orange peel', 'Muddle sugar and bitters, add whisky and ice, stir 30 s, garnish with peel.'),
  d('Keto Old Fashioned', '🥃', 'Whisky', true, '60 ml bourbon · sugar-free syrup · 2 dashes Angostura · orange peel', 'As the classic, with sugar-free syrup instead of sugar.'),
  d('Whisky Sour', '🍋', 'Whisky', false, '60 ml whisky · 30 ml lemon · 20 ml sugar syrup · egg white (optional)', 'Shake hard without ice, then with ice. Strain over fresh ice.'),
  d('Manhattan', '🍸', 'Whisky', false, '60 ml rye · 30 ml sweet vermouth · 2 dashes Angostura · cherry', 'Stir with ice, strain into a chilled glass, add the cherry.'),
  d('Rusty Nail', '🥃', 'Whisky', false, '45 ml Scotch · 25 ml Drambuie', 'Stir over ice in a short glass.'),
  d('Irish Coffee', '☕', 'Whisky', false, '40 ml Irish whiskey · hot coffee · 1 tsp brown sugar · lightly whipped cream', 'Dissolve sugar in coffee, add whiskey, float the cream on top.'),
  d('Hot Toddy', '🫖', 'Whisky', false, '45 ml whisky · 1 tbsp honey · lemon · hot water · cinnamon stick', 'Stir honey into hot water, add whisky and a squeeze of lemon.'),
  d('Mint Julep', '🌿', 'Whisky', false, '60 ml bourbon · 10 mint leaves · 15 ml sugar syrup · crushed ice', 'Gently press mint with syrup, add bourbon, pack with crushed ice.'),
  d('Penicillin', '🍯', 'Whisky', false, '50 ml blended Scotch · 20 ml lemon · 20 ml honey-ginger syrup · smoky Scotch float', 'Shake, strain over ice, float a little smoky Scotch on top.'),
  // Gin
  d('Gin & Tonic', '🍋', 'Gin', false, '45 ml gin · 150 ml tonic · lime wedge', 'Glass full of ice, gin, top with tonic, squeeze of lime.'),
  d('Gin & Diet Tonic', '🍋', 'Gin', true, '45 ml gin · 150 ml diet / sugar-free tonic · lime or cucumber', 'Same as a G&T with diet tonic. Cucumber is lovely with it.'),
  d('Dry Martini', '🍸', 'Gin', true, '60 ml gin · 10 ml dry vermouth · olive or lemon twist', 'Stir with lots of ice for 30 s, strain into a frozen glass.'),
  d('Gin Rickey', '🫧', 'Gin', true, '50 ml gin · ½ lime · soda water', 'Squeeze lime into a tall glass of ice, add gin, top with soda.'),
  d('Negroni', '🍊', 'Gin', false, '30 ml gin · 30 ml Campari · 30 ml sweet vermouth · orange peel', 'Stir over ice in a short glass, garnish with orange.'),
  d('Tom Collins', '🍋', 'Gin', false, '45 ml gin · 30 ml lemon · 15 ml sugar syrup · soda water', 'Shake gin, lemon and syrup, strain into a tall glass, top with soda.'),
  d('Gimlet', '🍸', 'Gin', false, '60 ml gin · 20 ml lime juice · 15 ml sugar syrup', 'Shake with ice and strain into a chilled glass.'),
  d('Bramble', '🫐', 'Gin', false, '50 ml gin · 25 ml lemon · 10 ml sugar syrup · 15 ml crème de mûre', 'Build over crushed ice, drizzle the blackberry liqueur on top.'),
  d('French 75', '🥂', 'Gin', false, '30 ml gin · 15 ml lemon · 10 ml sugar syrup · Champagne', 'Shake gin, lemon and syrup, strain into a flute, top with bubbles.'),
  // Vodka
  d('Vodka Soda', '🫧', 'Vodka', true, '45 ml vodka · soda water · fresh lime', 'Tall glass of ice, vodka, soda, big squeeze of lime.'),
  d('Vodka Martini', '🍸', 'Vodka', true, '60 ml vodka · 10 ml dry vermouth · olive', 'Stir (or shake) with ice and strain into a frozen glass.'),
  d('Moscow Mule', '🍺', 'Vodka', false, '45 ml vodka · 120 ml ginger beer · ½ lime', 'Copper mug of ice, lime, vodka, top with ginger beer.'),
  d('Skinny Mule', '🍺', 'Vodka', true, '45 ml vodka · diet ginger beer · ½ lime · mint', 'A Moscow Mule with diet ginger beer.'),
  d('Espresso Martini', '☕', 'Vodka', false, '45 ml vodka · 30 ml coffee liqueur · 30 ml fresh espresso', 'Shake very hard with ice for a good foam, strain, 3 coffee beans on top.'),
  d('Cosmopolitan', '🍸', 'Vodka', false, '40 ml citrus vodka · 15 ml Cointreau · 30 ml cranberry · 10 ml lime', 'Shake with ice, strain into a chilled glass, flamed orange peel.'),
  d('Bloody Mary', '🍅', 'Vodka', false, '45 ml vodka · 120 ml tomato juice · lemon · Worcestershire · Tabasco · celery salt', 'Roll between two jugs with ice, pour into a tall glass, celery stick.'),
  d('Screwdriver', '🍊', 'Vodka', false, '45 ml vodka · 120 ml orange juice', 'Build over ice and stir.'),
  // Rum
  d('Rum & Diet Coke', '🥤', 'Rum', true, '45 ml rum · diet cola · lime wedge', 'Tall glass of ice, rum, top with diet cola, squeeze of lime.'),
  d('Mojito', '🌿', 'Rum', false, '45 ml white rum · 8 mint leaves · ½ lime · 2 tsp sugar · soda water', 'Gently press mint, lime and sugar, add rum and crushed ice, top with soda.'),
  d('Skinny Mojito', '🌿', 'Rum', true, '45 ml white rum · mint · ½ lime · sweetener · soda water', 'As a mojito, with a sugar-free sweetener.'),
  d('Daiquiri', '🍸', 'Rum', false, '60 ml white rum · 25 ml lime · 15 ml sugar syrup', 'Shake hard with ice, strain into a chilled coupe.'),
  d('Piña Colada', '🥥', 'Rum', false, '50 ml white rum · 30 ml coconut cream · 90 ml pineapple juice', 'Blend with a cup of ice until smooth.'),
  d("Dark 'n' Stormy", '⛈️', 'Rum', false, '60 ml dark rum · 100 ml ginger beer · lime', 'Ginger beer over ice, float the dark rum on top.'),
  d('Mai Tai', '🍍', 'Rum', false, '30 ml white rum · 30 ml dark rum · 15 ml orange curaçao · 25 ml lime · 15 ml orgeat', 'Shake with crushed ice, garnish with mint and lime.'),
  // Tequila
  d('Margarita', '🍹', 'Tequila', false, '50 ml tequila · 25 ml lime · 20 ml Cointreau · salt rim', 'Shake with ice, strain into a salt-rimmed glass.'),
  d('Skinny Margarita', '🍹', 'Tequila', true, '50 ml tequila · 30 ml lime · splash soda · sweetener to taste · salt rim', 'Shake tequila and lime with ice, top with soda.'),
  d('Ranch Water', '🫧', 'Tequila', true, '50 ml tequila · 30 ml lime · sparkling mineral water', 'Tall glass of ice, tequila and lime, top with sparkling water.'),
  d('Paloma', '🍹', 'Tequila', false, '50 ml tequila · grapefruit soda · lime · pinch of salt', 'Salt and lime in a tall glass of ice, add tequila, top with grapefruit soda.'),
  d('Tequila Sunrise', '🌅', 'Tequila', false, '45 ml tequila · 90 ml orange juice · 15 ml grenadine', 'Tequila and juice over ice, slowly pour grenadine so it sinks.'),
  // Other
  d('Dry red wine', '🍷', 'Other', true, 'Pinot noir, merlot or shiraz · 150 ml', 'Drier wines have the fewest carbs.'),
  d('Dry white wine', '🥂', 'Other', true, 'Sauvignon blanc or pinot grigio · 150 ml', 'Avoid sweet styles like moscato or riesling.'),
  d('Brut Champagne', '🍾', 'Other', true, 'Brut or extra brut sparkling · 150 ml', 'The drier the label, the lower the sugar.'),
  d('Hard seltzer', '🫧', 'Other', true, '1 can sugar-free seltzer', 'Check the label for 0–2 g carbs.'),
  d('Aperol Spritz', '🍊', 'Other', false, '60 ml Aperol · 90 ml prosecco · splash soda · orange slice', 'Wine glass full of ice: prosecco, Aperol, soda, orange.'),
  d('Mimosa', '🥂', 'Other', false, 'Equal parts Champagne and orange juice', 'Pour Champagne first, then juice, into a flute.'),
  d('Sangria', '🍷', 'Other', false, 'Red wine · brandy · orange juice · chopped fruit · lemonade', 'Mix in a jug and chill for a few hours.'),
  d('Beer', '🍺', 'Other', false, '1 schooner / bottle', 'Regular beer is high in carbs, even light beer has some.'),
]

const BASES: Base[] = ['Whisky', 'Gin', 'Vodka', 'Rum', 'Tequila', 'Other']
const FAV_KEY = 'care.drinkFavourites'

function loadFavs(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) ?? '[]') as string[]) } catch { return new Set() }
}

export function DrinksGuide({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [ketoOnly, setKetoOnly] = useState(false)
  const [favOnly, setFavOnly] = useState(false)
  const [base, setBase] = useState<Base | 'All'>('All')
  const [sort, setSort] = useState<'az' | 'spirit'>('spirit')
  const [favs, setFavs] = useState(loadFavs)

  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    dialog.querySelector<HTMLElement>('.keto-close')?.focus()
    return () => dialog.close()
  }, [])

  const toggleFav = (name: string) => setFavs((prev) => {
    const next = new Set(prev)
    if (next.has(name)) next.delete(name); else next.add(name)
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...next])) } catch { /* private mode: just not saved */ }
    return next
  })

  const shown = useMemo(() => DRINKS
    .filter((x) => (!ketoOnly || x.keto) && (!favOnly || favs.has(x.name)) && (base === 'All' || x.base === base))
    .sort((a, b) => (sort === 'spirit' ? BASES.indexOf(a.base) - BASES.indexOf(b.base) : 0) || a.name.localeCompare(b.name)),
  [ketoOnly, favOnly, base, sort, favs])

  return (
    <dialog ref={ref} className="fullpop dr" onCancel={(e) => { e.preventDefault(); onClose() }} aria-label="Drinks">
      <header className="keto-head sd-head">
        <h2><span aria-hidden>🍸</span> Drinks</h2>
        <div className="keto-sort dr-sort" role="group" aria-label="Sort">
          <button className={sort === 'az' ? 'is-on' : ''} onClick={() => setSort('az')}>A→Z</button>
          <button className={sort === 'spirit' ? 'is-on' : ''} onClick={() => setSort('spirit')}>Spirit</button>
        </div>
        <button className="icon-btn keto-close" onClick={onClose} aria-label="Close"><X size={24} /></button>
      </header>

      <div className="dr-filters">
        <button className={`dr-chip dr-keto ${ketoOnly ? 'is-on' : ''}`} onClick={() => setKetoOnly(!ketoOnly)} aria-pressed={ketoOnly}>
          <span aria-hidden>🥑</span> Keto only
        </button>
        <button className={`dr-chip dr-fav ${favOnly ? 'is-on' : ''}`} onClick={() => setFavOnly(!favOnly)} aria-pressed={favOnly}>
          <span aria-hidden>❤️</span> Favourites{favs.size ? ` (${favs.size})` : ''}
        </button>
        <span className="dr-sep" aria-hidden />
        {(['All', ...BASES] as const).map((b) => (
          <button key={b} className={`dr-chip b-${b.toLowerCase()} ${base === b ? 'is-on' : ''}`} onClick={() => setBase(b)} aria-pressed={base === b}>
            {b}
          </button>
        ))}
      </div>

      <div className="dr-body">
        {shown.length === 0 ? (
          <p className="dr-empty">{favOnly && !favs.size ? 'Tap the ♡ on a drink to save it as a favourite.' : 'Nothing matches those filters.'}</p>
        ) : (
          <ul className="dr-grid">
            {shown.map((x) => {
              const fav = favs.has(x.name)
              return (
                <li key={x.name} className={`dr-card b-${x.base.toLowerCase()}`}>
                  <div className="dr-top">
                    <span className="dr-emoji" aria-hidden>{x.emoji}</span>
                    <div className="dr-title">
                      <h3>{x.name}</h3>
                      <div className="dr-tags">
                        <span className="dr-base">{x.base === 'Other' ? 'Wine & more' : x.base}</span>
                        {x.keto && <span className="dr-ketotag">🥑 Keto</span>}
                      </div>
                    </div>
                    <button className={`dr-heart ${fav ? 'is-on' : ''}`} onClick={() => toggleFav(x.name)}
                      aria-label={fav ? `Remove ${x.name} from favourites` : `Add ${x.name} to favourites`} aria-pressed={fav}>
                      <Heart size={22} fill={fav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <p className="dr-recipe">{x.recipe}</p>
                  <p className="dr-method">{x.method}</p>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </dialog>
  )
}
