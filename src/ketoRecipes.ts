/** Keto recipes for the Recipes tab of the 🥑 popup. Protein is a rough guide per serve. Add a recipe by adding an entry. */
export type Main = 'Eggs' | 'Chicken' | 'Beef' | 'Fish' | 'Treat'
export const MAINS: Main[] = ['Eggs', 'Chicken', 'Beef', 'Fish', 'Treat']

export interface Recipe {
  main: Main
  emoji: string
  name: string
  when: string
  time: string
  serves: number
  protein: string
  ingredients: string[]
  steps: string[]
}

export const RECIPES: Recipe[] = [
  {
    emoji: '🍳', main: 'Eggs', name: 'Big break-fast plate', when: '11:30 break-fast', time: '15 min', serves: 1, protein: '~35 g',
    ingredients: ['3 eggs', '3 rashers bacon', '½ avocado', 'Handful of spinach', '1 tbsp butter', 'Salt, pepper, chilli flakes'],
    steps: [
      'Fry the bacon until crisp. Move it to the plate.',
      'Wilt the spinach in the bacon fat for a minute.',
      'Add the butter and fry the eggs how you like them.',
      'Serve with sliced avocado, salt, pepper and chilli flakes.',
    ],
  },
  {
    emoji: '🍄', main: 'Eggs', name: 'Mushroom, spinach & cheese omelette', when: '11:30 break-fast', time: '10 min', serves: 1, protein: '~30 g',
    ingredients: ['3 eggs', '4 mushrooms, sliced', 'Handful of spinach', '40 g grated cheese', '1 tbsp butter'],
    steps: [
      'Fry the mushrooms in half the butter until golden. Add the spinach to wilt, then tip out.',
      'Whisk the eggs with salt and pepper. Melt the rest of the butter and pour in the eggs.',
      'When almost set, add the mushrooms, spinach and cheese to one half and fold over.',
    ],
  },
  {
    emoji: '🧁', main: 'Eggs', name: 'Egg muffins (meal prep)', when: 'Make ahead for the week', time: '30 min', serves: 4, protein: '~25 g (3 muffins)',
    ingredients: ['10 eggs', '100 g ham or bacon, chopped', '1 capsicum, diced', 'Handful of spinach, chopped', '100 g grated cheese'],
    steps: [
      'Heat the oven to 180 °C and grease a 12-hole muffin tray.',
      'Share the ham, capsicum, spinach and cheese between the holes.',
      'Whisk the eggs with salt and pepper and pour over.',
      'Bake 20 minutes until set. Keeps 4 days in the fridge.',
    ],
  },
  {
    emoji: '🍗', main: 'Chicken', name: 'Garlic-butter chicken thighs & broccoli', when: 'Meal before 6 pm', time: '35 min', serves: 2, protein: '~45 g',
    ingredients: ['500 g chicken thighs (skin on)', '1 head broccoli, in florets', '3 tbsp butter', '3 garlic cloves, crushed', 'Lemon', 'Olive oil'],
    steps: [
      'Heat the oven to 200 °C. Season the chicken and sear skin-side down until crisp.',
      'Toss the broccoli in olive oil and spread it around the chicken in a tray.',
      'Roast 20–25 minutes until the chicken is cooked through.',
      'Melt the butter with the garlic, pour over and finish with a squeeze of lemon.',
    ],
  },
  {
    emoji: '🥩', main: 'Beef', name: 'Steak, mushrooms & salad', when: 'Meal before 6 pm', time: '20 min', serves: 1, protein: '~45 g',
    ingredients: ['200 g rump or scotch fillet', '6 mushrooms, sliced', '1 tbsp butter', 'Leafy greens, capsicum, olives', 'Olive oil & lemon for dressing'],
    steps: [
      'Bring the steak to room temperature and season well.',
      'Sear in a hot pan 3–4 minutes a side for medium-rare. Rest 5 minutes.',
      'Fry the mushrooms in the butter and steak juices.',
      'Serve with a salad dressed with olive oil and lemon.',
    ],
  },
  {
    emoji: '🐟', main: 'Fish', name: 'Lemon-butter fish & greens', when: 'Meal before 6 pm', time: '15 min', serves: 1, protein: '~40 g',
    ingredients: ['200 g fish fillet (salmon, barramundi or snapper)', '1 tbsp butter', 'Lemon', 'Broccoli or leafy greens', 'Olive oil'],
    steps: [
      'Pat the fish dry, season, and fry skin-side down in olive oil for 4 minutes.',
      'Flip, add the butter and baste for 1–2 minutes until just cooked.',
      'Squeeze over the lemon. Serve with steamed or pan-fried greens.',
    ],
  },
  {
    emoji: '🥗', main: 'Chicken', name: 'Chicken & avocado salad', when: 'Either meal', time: '10 min', serves: 1, protein: '~40 g',
    ingredients: ['150 g cooked chicken', '½ avocado', 'Leafy greens', 'Capsicum and olives', 'A few walnuts or pecans', 'Olive oil, lemon, salt'],
    steps: [
      'Pile the greens, capsicum and olives into a bowl.',
      'Top with sliced chicken, avocado and the nuts.',
      'Dress with olive oil, lemon and salt.',
    ],
  },
  {
    emoji: '🍓', main: 'Treat', name: 'Berries & cream', when: 'Treat, before 6 pm', time: '5 min', serves: 1, protein: '~3 g',
    ingredients: ['A small handful of raspberries or strawberries', '3 tbsp cream, whipped', 'A few macadamias, chopped'],
    steps: ['Whip the cream, spoon over the berries and scatter the macadamias.'],
  },
]
