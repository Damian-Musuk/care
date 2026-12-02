/**
 * The Drinks tab of the 🥑 Keto popup. Carb counts are rough figures per usual serve
 * (150 ml glass of wine, 375 ml stubby or can, 30 ml nip): labels vary, so check the can.
 */
export type Level = 'yes' | 'some' | 'no'
export interface KetoDrink { emoji: string; name: string; level: Level; note: string }

const yes = (emoji: string, name: string, note: string): KetoDrink => ({ emoji, name, level: 'yes', note })
const some = (emoji: string, name: string, note: string): KetoDrink => ({ emoji, name, level: 'some', note })
const no = (emoji: string, name: string, note: string): KetoDrink => ({ emoji, name, level: 'no', note })

/** Mon–Fri is keto with no alcohol; a midweek family dinner is the exception. */
export const DRINK_TIP = 'Mon–Fri: keto, no alcohol. Midweek family dinner? Pick green, keep it to two, and have water in between. Weekends: anything goes.'

export const KETO_DRINKS: KetoDrink[] = [
  // Always fine
  yes('💧🍋', 'Water', 'Still, sparkling or with lemon. Several glasses a day, and one between drinks.'),
  yes('🫧', 'Soda & sparkling water', '0 g. Soda water, mineral water, plain seltzer.'),
  yes('☕', 'Black coffee', '0 g. Long black, espresso, cold brew. A dash of cream is fine.'),
  yes('🫖🍵', 'Tea', '0 g. Black, green or herbal, no sugar.'),
  yes('🥤', 'Zero-sugar soft drinks', 'Coke Zero, Pepsi Max, Sprite Zero, diet ginger beer.'),
  yes('🥛🌰', 'Unsweetened almond & coconut milk', 'About 1 g a cup. Check it says unsweetened.'),
  // Alcohol that fits
  yes('🥃🧊', 'Spirits, neat or on ice', '0 g. Whisky, gin, vodka, rum, tequila, brandy.'),
  yes('🥃🫧', 'Spirit with soda or a diet mixer', 'Vodka soda, Scotch & soda, rum & Coke Zero, gin & diet tonic.'),
  yes('🍸🫒', 'Dry Martini', 'About 0–1 g. Gin or vodka with a splash of dry vermouth.'),
  yes('🍷', 'Pinot Noir, Merlot & Cab Sav', 'About 3–4 g a glass. The best wine pick.'),
  yes('🍾🥂', 'Brut sparkling & Champagne', 'About 1–2 g a glass. Brut Nature and Extra Brut are driest.'),
  yes('🫧🍋', 'Zero-sugar seltzers & premixes', 'Only cans that say 0–2 g carbs on the label.'),
  // Moderation
  some('🍷', 'Shiraz, Malbec & Zinfandel', 'About 4–5 g a glass. Riper and fruitier, so one glass.'),
  some('🥂🌸', 'Chardonnay, Sauv Blanc & rosé', 'About 3–5 g a glass. Pinot Grigio is about the same.'),
  some('🍾', 'Prosecco', 'About 2–4 g a glass. "Extra dry" on the label is sweeter than Brut.'),
  some('🍺🪶', 'Low-carb beer', 'Pure Blonde, Hahn Ultra Crisp, Great Northern Super Crisp. About 2–3 g a stubby.'),
  some('🍺🚫', 'Non-alcoholic beer', 'Varies a lot, 3–15 g. Check the label.'),
  some('🍹🍋', 'Skinny cocktails', 'Skinny Margarita, Ranch Water, Skinny Mojito. Ask for no sugar syrup.'),
  some('☕🥛', 'Flat white, latte & cappuccino', 'Milk adds about 10 g to a regular latte. A piccolo or a dash of cream is better.'),
  some('🥛', 'Milk', 'A splash in tea is fine. A glass is about 12 g.'),
  some('🍵🫧', 'Kombucha', 'About 4–8 g a bottle. Pick the low-sugar ones.'),
  // Avoid
  no('🍺', 'Beer & lager', 'About 10–13 g a schooner or stubby.'),
  no('🍺🍻', 'Craft beer, IPA & stout', '15–20 g or more a pint.'),
  no('🍏🍺', 'Cider', 'About 20–25 g a bottle, even the dry ones.'),
  no('🥫🥃', 'Premixed cans', 'Bundy & Cola, Jim Beam & Cola, vodka cruisers: 25–40 g a can.'),
  no('🍋🫧', 'Tonic water & lemonade', 'Regular tonic is about 9 g per 100 ml. Ask for diet tonic.'),
  no('🍹', 'Classic cocktails', 'Margarita, Mojito, Daiquiri, Piña Colada, Espresso Martini.'),
  no('🍊🥂', 'Spritz, Mimosa & Sangria', 'Aperol, juice and lemonade are all sugar.'),
  no('🍫🥃', 'Liqueurs', 'Baileys, Kahlúa, Cointreau, Frangelico: 10–20 g a nip.'),
  no('🍾🍯', 'Moscato, Port & sweet wines', '10 g or more a glass. Riesling and dessert wines too.'),
  no('🍅🥃', 'Bloody Mary', 'Tomato juice adds about 7–10 g.'),
  no('🥤', 'Sugary soft drinks', 'Coke, lemonade, ginger beer: about 40 g a can.'),
  no('🧃🍊', 'Juice', 'Orange, apple, cranberry: about 25 g a glass.'),
  no('⚡', 'Energy drinks', 'About 40 g a can. Sugar-free versions are fine.'),
  no('🥥', 'Coconut water', 'About 9 g a glass.'),
  no('🍫☕', 'Hot chocolate, mocha & chai latte', 'Sweet powders and syrups: 25 g or more.'),
  no('🥤🍓', 'Smoothies & milkshakes', '40 g or more.'),
  no('🧋', 'Bubble tea', '40–60 g a cup.'),
]
