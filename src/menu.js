// Poster order. Prices and descriptions are illustrative until approved by BBQ Brothers.
export const demoPricing = true
const sections = {
  'Fish Items': [
    ['fish-finger', 'Fish Fry Finger', 275, 'Crisp fish fingers with a golden crumb and a squeeze of lime.'],
    [
      'fish-tikka',
      'Fish Tikka',
      345,
      'Tender fish, peppers and onions grilled on skewers until the edges char.',
    ],
  ],
  Chicken: [
    [
      'chicken-tikka',
      'Chicken Tikka',
      295,
      'Boneless chicken bites marinated in spices and grilled over charcoal.',
    ],
    ['malai', 'Chicken Malai Tikka', 325, 'A creamy, lightly spiced tikka with a smoky finish.', 'mallai'],
    ['masala-tikka', 'Chicken Masala Tikka', 315, 'Chicken tikka coated in a punchy red masala.'],
    [
      'tandoori',
      'Chicken Tandoori',
      495,
      'Charcoal-roasted chicken with a fiery red marinade and a squeeze of lime.',
      'tandoori chicken',
    ],
    [
      'chicken-seekh',
      'Chicken Seekh Kabab',
      275,
      'Minced chicken with fresh herbs and spices, grilled on skewers.',
      'seek kebab',
    ],
    ['lollipop', 'Chicken Lollipop', 255, 'Chicken drumettes with a crisp, spicy red coating.', 'lollypop'],
    [
      'chilli-chicken',
      'Chilli Chicken',
      285,
      'Wok-tossed chicken with sweet peppers, onions and chilli sauce.',
    ],
    ['crispy', 'Crispy Chicken', 265, 'Crunchy golden chicken strips with a peppery crust.'],
    ['manchurian', 'Chicken Manchurian', 285, 'Chicken in a savoury Indo-Chinese sauce with spring onions.'],
    ['lemon', 'Lemon Chicken', 295, 'Seared chicken with lemon, cracked pepper and herbs.'],
    ['chicken-roll', 'Chicken Roll', 155, 'Spiced chicken and fresh onions wrapped in a warm flatbread.'],
  ],
  Mutton: [
    [
      'mutton-seekh',
      'Mutton Seekh Kabab',
      365,
      'Spiced minced mutton slowly grilled over glowing coals.',
      'seek kebab',
    ],
  ],
  Eggs: [
    ['boiled', 'Boiled Egg', 30, 'A simple boiled egg with a sprinkle of seasoning.'],
    ['egg-fry', 'Boiled Egg Fry', 55, 'Boiled egg pan-fried with spices.'],
    ['omelette', 'Egg Omelette', 65, 'A golden omelette with onions and herbs.', 'amlet'],
    ['bread-omelette', 'Egg Bread Omelette', 85, 'A masala omelette cooked with toasted bread.', 'amlet'],
    ['chilli-egg', 'Chilli Egg', 135, 'Egg tossed with peppers and a tangy chilli glaze.', 'chilly'],
    ['egg-paratha', 'Egg Paratha', 95, 'A flaky, griddle-cooked flatbread layered with egg.'],
    ['egg-roll', 'Egg Roll', 105, 'Egg and sliced vegetables rolled in a soft paratha.'],
  ],
  Momos: [
    [
      'momos',
      'Chicken Momos',
      145,
      'Steamed dumplings with a juicy chicken filling and a bright chilli dip.',
    ],
    ['fried-momos', 'Fried Chicken Momos', 165, 'Chicken dumplings fried until crisp and golden.', 'fry'],
    ['kurkure', 'Kurkure Chicken Momos', 185, 'Chicken momos with an extra-crunchy crumb coating.'],
    ['mutton-momos', 'Mutton Momos', 205, 'Tender dumplings filled with spiced minced mutton.'],
    [
      'chicken-sandwich',
      'Grilled Chicken Sandwich with Egg & Cheese',
      195,
      'Grilled chicken, egg and cheese served between toasted slices.',
      'sandwitch',
    ],
  ],
  'Gravy & Curry': [
    ['egg-curry', 'Egg Curry', 165, 'Boiled eggs in a warming onion and tomato gravy.'],
    ['fish-curry', 'Fish Curry', 325, 'Fish simmered in a fragrant spiced curry.'],
    ['chicken-curry', 'Chicken Curry', 275, 'Chicken cooked in a homestyle masala gravy.'],
    ['afghani', 'Chicken Afghani', 345, 'Tender chicken in a mellow, creamy gravy.'],
    ['changezi', 'Chicken Changezi', 335, 'Roasted chicken simmered in a rich tomato and onion gravy.'],
    ['rogan', 'Mutton Rogan Josh', 425, 'Slow-cooked mutton in an aromatic red gravy.'],
    ['deshi', 'Deshi Mutton Curry', 395, 'A rustic, boldly spiced mutton curry.', 'desi'],
  ],
  Biryani: [
    [
      'muradabadi',
      'Muradabadi Chicken Biryani',
      245,
      'Delicately seasoned rice cooked with chicken and whole spices.',
      'moradabadi',
    ],
    [
      'hyderabadi',
      'Hyderabadi Chicken Biryani',
      295,
      'Layers of spiced chicken, fragrant basmati and fried onions.',
    ],
    [
      'mutton-dum',
      'Mutton Dum Biryani',
      395,
      'Slow-cooked mutton and saffron basmati layered with fried onions and mint.',
    ],
  ],
  Breads: [
    ['roomali', 'Roomali Roti', 35, 'A delicate, paper-thin folded flatbread.', 'rumali'],
    ['khamira', 'Khamira Roti', 45, 'A soft, leavened bread with a gently toasted crust.', 'khameeri'],
    ['plain-naan', 'Plain Naan', 55, 'Soft naan with lightly blistered edges.'],
    ['dhaga', 'Plain Dhaga Roti', 45, 'A warm flatbread to pair with curry or grilled meats.'],
    ['naan', 'Naan', 65, 'Tandoor-baked bread with a soft centre.'],
  ],
  'Biryani (Veg.)': [
    ['soya', 'Veg Biryani with Soya Chaap', 225, 'Fragrant basmati layered with spiced soya chaap.'],
    [
      'kathal',
      'Kathal Dum Biryani',
      245,
      'Jackfruit and long-grain rice cooked together under seal.',
      'jackfruit',
    ],
  ],
  'Naashta & Hi-Tea': [
    ['bedmi', 'Bedmi Puri with Sabji', 95, 'Puffed, spiced puris served with vegetable curry.'],
    ['kachori', 'Kachori with Sabji', 85, 'Flaky stuffed kachori paired with a potato curry.'],
    [
      'chole',
      'Chole Bhature with Dry/Aloo Sabji',
      145,
      'Chickpea curry with fluffy bhature and a vegetable side.',
    ],
    [
      'samosa',
      'Samosa (Variety)',
      35,
      'Crisp, savoury pastry pockets. Ask about today’s fillings.',
      'samosha',
    ],
    ['pakoda', 'Bread Pakoda', 55, 'Bread dipped in a seasoned batter and fried until golden.', 'pakora'],
    ['jalebi', 'Jalebi', 65, 'Crisp spirals soaked in sugar syrup.'],
  ],
  'Hot & Cold Beverages': [
    [
      'tea',
      'Tea with Matthi, Biscuit or Bun Maska',
      55,
      'A cup of tea with your choice of accompaniment.',
      'band maska chai',
    ],
    ['coffee', 'Coffee (Cold / Hot)', 95, 'Choose a chilled coffee or a freshly brewed hot cup.'],
    [
      'mojito',
      'Mojito (Flavour Variety)',
      125,
      'A refreshing cooler over ice. Ask about available flavours.',
      'mozito',
    ],
    [
      'egg-megal',
      'Egg (Megal)',
      85,
      'Please confirm this egg preparation with the restaurant before ordering.',
    ],
    [
      'veg-sandwich',
      'Plain / Grilled Veg Sandwich',
      115,
      'A vegetable sandwich served plain or grilled.',
      'sandwitch c. veg',
    ],
    ['drinks', 'Soft Drinks / Water', 45, 'Ask about the selection of chilled soft drinks and water.'],
  ],
}
export const categories = Object.keys(sections)
export const dishes = Object.entries(sections).flatMap(([category, rows]) =>
  rows.map(([id, name, price, description, aliases = '']) => ({
    id,
    name,
    category,
    price,
    description,
    aliases,
    veg:
      ['Breads', 'Biryani (Veg.)', 'Naashta & Hi-Tea', 'Hot & Cold Beverages'].includes(category) &&
      id !== 'egg-megal',
  })),
)
export const findDish = (id) => dishes.find((d) => d.id === id)
export const photo = (dish) => (import.meta.env?.BASE_URL || '/') + 'menu/' + dish.id + '.webp'
export const money = (n) => '₹' + n.toLocaleString('en-IN')
export const tablePattern = /^(0?[1-9]|[1-9]\d)$/
