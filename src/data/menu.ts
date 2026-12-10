/**
 * The restaurant's menu: the single file to edit when dishes, prices or
 * details change. Everything the guest menu page shows comes from here.
 *
 * - Prices are in Moroccan dirhams (whole numbers).
 * - Every text has an English (`en`) and a French (`fr`) version.
 * - To show a real photo, put the image in `public/menu-photos/` and set
 *   `photo: 'file-name.jpg'` on the dish. Dishes without a photo show a
 *   zellige-pattern placeholder.
 * - Optional restaurant details (phone, hours, street address) are hidden
 *   on the page until they are filled in.
 */

export type Lang = 'en' | 'fr'
export type Text = Record<Lang, string>

/** Badges shown on a dish. */
export type Tag = 'vegetarian' | 'spicy' | 'chef'

/** Allergens, as listed in the dish details. */
export type Allergen =
  | 'gluten'
  | 'eggs'
  | 'milk'
  | 'nuts'
  | 'peanuts'
  | 'sesame'
  | 'fish'
  | 'shellfish'
  | 'celery'
  | 'sulphites'

/** Drawing used on the placeholder when a dish has no photo. */
export type Art =
  | 'breakfast'
  | 'soup'
  | 'salad'
  | 'pastry'
  | 'tagine'
  | 'couscous'
  | 'pastilla'
  | 'pizza'
  | 'orange'
  | 'crescent'
  | 'teapot'
  | 'glass'
  | 'cup'
  | 'bottle'

/** Tile colours of the placeholder pattern. */
export type Palette = 'terracotta' | 'green' | 'saffron' | 'blue' | 'rose' | 'mint'

/** Practical notes shown to guests. */
export type GoodToKnow = 'cash' | 'wifi' | 'dogs' | 'reservations'

export interface Dish {
  id: string
  name: Text
  description: Text
  price: number
  tags?: Tag[]
  allergens?: Allergen[]
  /** Number of people the dish is meant for (shown when 2 or more). */
  serves?: number
  /** Short extra line, e.g. availability ("In season"). */
  note?: Text
  /** File name inside `public/menu-photos/`. */
  photo?: string
  /** Placeholder drawing; defaults to the category's. */
  art?: Art
  /** 3D model for "View on my table". */
  model?: DishModel
}

/**
 * A dish in 3D, modelled at real size (1 unit = 1 metre), files in `public/models/`.
 */
export interface DishModel {
  /** glTF binary: the 3D view on the page and AR on Android. */
  glb: string
  /** USDZ for AR on iPhone and iPad (made on the phone from the GLB when missing). */
  usdz?: string
  /** Picture of the model, shown while the 3D view loads and as the dish picture. */
  poster?: string
}

export interface Category {
  id: string
  name: Text
  intro?: Text
  art: Art
  palette: Palette
  dishes: Dish[]
}

export interface Restaurant {
  name: string
  tagline: Text
  /** One or two sentences under the name. */
  about: Text
  /** Area shown in the header and footer. */
  location: Text
  /** Street address, if guests need it. */
  address?: string
  phone?: string
  hours?: Text
  instagram?: string
  tripadvisor?: string
  goodToKnow: GoodToKnow[]
  /** Currency label written after prices. */
  currency: Text
  priceNote: Text
}

export const RESTAURANT: Restaurant = {
  name: 'Garden Fès',
  tagline: { en: 'Coffee & Restaurant', fr: 'Café & Restaurant' },
  about: {
    en: 'A quiet garden hidden in the lanes of the old medina. Home-made Moroccan classics, Berber coffee and fresh juices.',
    fr: 'Un jardin paisible caché dans les ruelles de la vieille médina. Classiques marocains faits maison, café berbère et jus frais.',
  },
  location: { en: 'Fès el-Bali, Medina of Fès', fr: 'Fès el-Bali, médina de Fès' },
  instagram: 'https://www.instagram.com/gardenfescafe/',
  tripadvisor:
    'https://www.tripadvisor.com/Restaurant_Review-g293733-d34335004-Reviews-Garden_Fes_Cafe_Restaurant-Fez_Fez_Meknes.html',
  goodToKnow: ['cash', 'wifi', 'dogs', 'reservations'],
  currency: { en: 'MAD', fr: 'DH' },
  priceNote: {
    en: 'Prices in Moroccan dirhams, service included. Payment in cash only.',
    fr: 'Prix en dirhams marocains, service compris. Paiement en espèces uniquement.',
  },
}

export const MENU: Category[] = [
  {
    id: 'breakfast',
    name: { en: 'Breakfast & brunch', fr: 'Petit-déjeuner & brunch' },
    intro: {
      en: 'Start the day under the trees.',
      fr: 'Commencez la journée sous les arbres.',
    },
    art: 'breakfast',
    palette: 'saffron',
    dishes: [
      {
        id: 'moroccan-breakfast',
        name: { en: 'Moroccan breakfast', fr: 'Petit-déjeuner marocain' },
        description: {
          en: 'Msemen and baghrir pancakes with honey, amlou and olive oil, olives, fresh cheese, an egg, orange juice and mint tea or coffee.',
          fr: 'Msemen et baghrir avec miel, amlou et huile d’olive, olives, fromage frais, un œuf, jus d’orange et thé à la menthe ou café.',
        },
        price: 50,
        tags: ['chef'],
        allergens: ['gluten', 'eggs', 'milk', 'nuts'],
      },
      {
        id: 'berber-omelette',
        name: { en: 'Berber omelette', fr: 'Omelette berbère' },
        description: {
          en: 'Eggs cooked in a small tagine with tomatoes, onions, cumin and herbs, served with bread.',
          fr: 'Œufs cuits dans un petit tajine avec tomates, oignons, cumin et herbes, servis avec du pain.',
        },
        price: 35,
        tags: ['vegetarian'],
        allergens: ['eggs', 'gluten'],
        art: 'tagine',
      },
      {
        id: 'msemen-honey',
        name: { en: 'Msemen with honey', fr: 'Msemen au miel' },
        description: {
          en: 'Flaky square Moroccan pancakes, warm from the pan, with honey and butter.',
          fr: 'Crêpes feuilletées marocaines, chaudes, servies avec miel et beurre.',
        },
        price: 20,
        tags: ['vegetarian'],
        allergens: ['gluten', 'milk'],
        art: 'pastry',
      },
      {
        id: 'garden-brunch',
        name: { en: 'Garden brunch', fr: 'Brunch du jardin' },
        description: {
          en: 'A generous spread: Moroccan breads and pancakes, eggs, cheese, olives, amlou, honey, jam, seasonal fruit, fresh juices and hot drinks.',
          fr: 'Un grand assortiment : pains et crêpes marocaines, œufs, fromage, olives, amlou, miel, confiture, fruits de saison, jus frais et boissons chaudes.',
        },
        price: 130,
        serves: 2,
        allergens: ['gluten', 'eggs', 'milk', 'nuts'],
      },
    ],
  },
  {
    id: 'starters',
    name: { en: 'Soups & starters', fr: 'Soupes & entrées' },
    art: 'salad',
    palette: 'terracotta',
    dishes: [
      {
        id: 'harira',
        name: { en: 'Harira', fr: 'Harira' },
        description: {
          en: 'Traditional tomato, lentil and chickpea soup with fresh coriander and lemon, served with dates.',
          fr: 'Soupe traditionnelle de tomates, lentilles et pois chiches à la coriandre fraîche et au citron, servie avec des dattes.',
        },
        price: 20,
        allergens: ['gluten', 'celery'],
        art: 'soup',
      },
      {
        id: 'moroccan-salads',
        name: { en: 'Moroccan salads', fr: 'Salades marocaines' },
        description: {
          en: 'A selection of small cooked and fresh salads: zaalouk, carrots with cumin, beetroot, peppers and more.',
          fr: 'Assortiment de petites salades cuites et crues : zaalouk, carottes au cumin, betterave, poivrons et plus.',
        },
        price: 40,
        tags: ['vegetarian'],
        serves: 2,
      },
      {
        id: 'zaalouk',
        name: { en: 'Zaalouk', fr: 'Zaalouk' },
        description: {
          en: 'Smoky aubergine and tomato dip with garlic, paprika and olive oil, with warm bread.',
          fr: 'Caviar d’aubergines fumées et tomates à l’ail, au paprika et à l’huile d’olive, avec du pain chaud.',
        },
        price: 25,
        tags: ['vegetarian'],
        allergens: ['gluten'],
      },
      {
        id: 'briouates',
        name: { en: 'Briouates', fr: 'Briouates' },
        description: {
          en: 'Crisp pastry triangles filled with spiced minced beef, or with cheese and herbs.',
          fr: 'Triangles de pâte croustillants, farcis de viande hachée épicée ou de fromage aux herbes.',
        },
        price: 35,
        allergens: ['gluten', 'eggs', 'milk'],
        art: 'pastry',
      },
    ],
  },
  {
    id: 'tagines',
    name: { en: 'Tagines', fr: 'Tajines' },
    intro: {
      en: 'Slow-cooked in clay, the way it is done at home.',
      fr: 'Mijotés dans l’argile, comme à la maison.',
    },
    art: 'tagine',
    palette: 'green',
    dishes: [
      {
        id: 'tagine-chicken-lemon',
        name: {
          en: 'Chicken, preserved lemon and olives',
          fr: 'Poulet, citron confit et olives',
        },
        description: {
          en: 'Chicken with ginger, saffron and onions, finished with preserved lemon and olives.',
          fr: 'Poulet au gingembre, safran et oignons, relevé de citron confit et d’olives.',
        },
        price: 70,
        tags: ['chef'],
      },
      {
        id: 'tagine-beef-prunes',
        name: {
          en: 'Beef with prunes and almonds',
          fr: 'Bœuf aux pruneaux et amandes',
        },
        description: {
          en: 'Beef braised for hours with cinnamon and honey, topped with prunes, toasted almonds and sesame.',
          fr: 'Bœuf braisé longuement à la cannelle et au miel, pruneaux, amandes grillées et sésame.',
        },
        price: 85,
        allergens: ['nuts', 'sesame'],
      },
      {
        id: 'tagine-kefta',
        name: { en: 'Kefta with eggs', fr: 'Kefta aux œufs' },
        description: {
          en: 'Spiced beef meatballs in a tomato and cumin sauce, with eggs baked on top.',
          fr: 'Boulettes de bœuf épicées en sauce tomate au cumin, œufs cuits par-dessus.',
        },
        price: 60,
        tags: ['spicy'],
        allergens: ['eggs'],
      },
      {
        id: 'tagine-berber',
        name: { en: 'Berber tagine', fr: 'Tajine berbère' },
        description: {
          en: 'Beef and seasonal vegetables arranged in a cone and slow-cooked with saffron and ginger.',
          fr: 'Bœuf et légumes de saison disposés en cône, mijotés au safran et au gingembre.',
        },
        price: 70,
      },
      {
        id: 'tagine-vegetables',
        name: { en: 'Vegetable tagine', fr: 'Tajine de légumes' },
        description: {
          en: 'Carrots, courgettes, potatoes, peas and tomatoes with ras el hanout, olives and preserved lemon.',
          fr: 'Carottes, courgettes, pommes de terre, petits pois et tomates au ras el hanout, olives et citron confit.',
        },
        price: 55,
        tags: ['vegetarian'],
      },
    ],
  },
  {
    id: 'couscous',
    name: { en: 'Couscous', fr: 'Couscous' },
    intro: {
      en: 'Served every day, not only on Fridays.',
      fr: 'Servi tous les jours, pas seulement le vendredi.',
    },
    art: 'couscous',
    palette: 'saffron',
    dishes: [
      {
        id: 'couscous-vegetables',
        name: { en: 'Seven vegetables', fr: 'Aux sept légumes' },
        description: {
          en: 'Steamed semolina with pumpkin, carrots, turnips, courgettes, cabbage, chickpeas and a light broth.',
          fr: 'Semoule vapeur avec potiron, carottes, navets, courgettes, chou, pois chiches et un bouillon léger.',
        },
        price: 55,
        tags: ['vegetarian'],
        allergens: ['gluten', 'celery'],
      },
      {
        id: 'couscous-chicken',
        name: { en: 'Chicken and vegetables', fr: 'Poulet et légumes' },
        description: {
          en: 'Our vegetable couscous with saffron chicken.',
          fr: 'Notre couscous aux légumes avec du poulet au safran.',
        },
        price: 70,
        allergens: ['gluten', 'celery'],
      },
      {
        id: 'couscous-tfaya',
        name: { en: 'Beef tfaya', fr: 'Bœuf tfaya' },
        description: {
          en: 'Beef with a sweet topping of caramelised onions, raisins and cinnamon, with fried almonds.',
          fr: 'Bœuf surmonté d’oignons caramélisés, raisins secs et cannelle, avec des amandes frites.',
        },
        price: 85,
        tags: ['chef'],
        allergens: ['gluten', 'nuts'],
      },
    ],
  },
  {
    id: 'specialities',
    name: { en: 'Fès specialities', fr: 'Spécialités de Fès' },
    intro: {
      en: 'Pastilla was born in Fès. Ours is baked to order.',
      fr: 'La pastilla est née à Fès. La nôtre est cuite à la commande.',
    },
    art: 'pastilla',
    palette: 'blue',
    dishes: [
      {
        id: 'pastilla-chicken',
        name: { en: 'Chicken pastilla', fr: 'Pastilla au poulet' },
        description: {
          en: 'Crisp, flaky pie of spiced chicken, eggs and almonds, dusted with icing sugar and cinnamon. Sweet and savoury.',
          fr: 'Feuilleté croustillant de poulet épicé, œufs et amandes, saupoudré de sucre glace et de cannelle. Sucré-salé.',
        },
        price: 70,
        tags: ['chef'],
        allergens: ['gluten', 'eggs', 'nuts', 'milk'],
        model: { glb: 'pastilla-chicken.glb', usdz: 'pastilla-chicken.usdz', poster: 'pastilla-chicken.webp' },
      },
      {
        id: 'pastilla-seafood',
        name: { en: 'Seafood pastilla', fr: 'Pastilla aux fruits de mer' },
        description: {
          en: 'Prawns, calamari and white fish with vermicelli and chermoula in crisp pastry.',
          fr: 'Crevettes, calamars et poisson blanc, vermicelles et chermoula en feuille croustillante.',
        },
        price: 90,
        tags: ['spicy'],
        allergens: ['gluten', 'eggs', 'fish', 'shellfish'],
      },
      {
        id: 'family-plate',
        name: { en: 'Family table', fr: 'Table familiale' },
        description: {
          en: 'To share: Moroccan salads, a tagine and a couscous of your choice, bread, seasonal fruit and a pot of mint tea.',
          fr: 'À partager : salades marocaines, un tajine et un couscous au choix, pain, fruits de saison et une théière de thé à la menthe.',
        },
        price: 260,
        serves: 4,
        allergens: ['gluten', 'celery'],
        art: 'tagine',
      },
    ],
  },
  {
    id: 'pizza',
    name: { en: 'Pizza & more', fr: 'Pizzas & plus' },
    art: 'pizza',
    palette: 'terracotta',
    dishes: [
      {
        id: 'pizza-margherita',
        name: { en: 'Margherita', fr: 'Margherita' },
        description: {
          en: 'Tomato, mozzarella, olive oil and herbs.',
          fr: 'Tomate, mozzarella, huile d’olive et herbes.',
        },
        price: 50,
        tags: ['vegetarian'],
        allergens: ['gluten', 'milk'],
      },
      {
        id: 'pizza-vegetables',
        name: { en: 'Garden vegetables', fr: 'Légumes du jardin' },
        description: {
          en: 'Tomato, mozzarella, peppers, courgettes, aubergine, onions and olives.',
          fr: 'Tomate, mozzarella, poivrons, courgettes, aubergine, oignons et olives.',
        },
        price: 55,
        tags: ['vegetarian'],
        allergens: ['gluten', 'milk'],
      },
      {
        id: 'pizza-kefta',
        name: { en: 'Kefta pizza', fr: 'Pizza kefta' },
        description: {
          en: 'Tomato, mozzarella, spiced beef kefta, onions and olives.',
          fr: 'Tomate, mozzarella, kefta de bœuf épicée, oignons et olives.',
        },
        price: 65,
        tags: ['spicy'],
        allergens: ['gluten', 'milk'],
      },
    ],
  },
  {
    id: 'desserts',
    name: { en: 'Desserts', fr: 'Desserts' },
    art: 'orange',
    palette: 'rose',
    dishes: [
      {
        id: 'orange-cinnamon',
        name: { en: 'Oranges with cinnamon', fr: 'Oranges à la cannelle' },
        description: {
          en: 'Sliced oranges with orange-blossom water and a dusting of cinnamon.',
          fr: 'Oranges en tranches à l’eau de fleur d’oranger, saupoudrées de cannelle.',
        },
        price: 20,
        tags: ['vegetarian'],
      },
      {
        id: 'jawhara',
        name: { en: 'Jawhara', fr: 'Jawhara' },
        description: {
          en: 'Milk pastilla from Fès: crisp pastry layered with orange-blossom custard and toasted almonds.',
          fr: 'Pastilla au lait de Fès : feuilles croustillantes, crème à la fleur d’oranger et amandes grillées.',
        },
        price: 35,
        tags: ['vegetarian', 'chef'],
        allergens: ['gluten', 'eggs', 'milk', 'nuts'],
        art: 'pastilla',
      },
      {
        id: 'pastries',
        name: { en: 'Moroccan pastries', fr: 'Pâtisseries marocaines' },
        description: {
          en: 'A plate of cornes de gazelle, ghriba and chebakia, best with mint tea.',
          fr: 'Assiette de cornes de gazelle, ghriba et chebakia, idéale avec le thé à la menthe.',
        },
        price: 30,
        tags: ['vegetarian'],
        allergens: ['gluten', 'eggs', 'nuts', 'sesame'],
        art: 'crescent',
      },
    ],
  },
  {
    id: 'drinks',
    name: { en: 'Coffee, tea & juices', fr: 'Café, thé & jus' },
    art: 'teapot',
    palette: 'mint',
    dishes: [
      {
        id: 'mint-tea',
        name: { en: 'Moroccan mint tea', fr: 'Thé à la menthe' },
        description: {
          en: 'Green tea with fresh mint, poured from high. A pot to share.',
          fr: 'Thé vert à la menthe fraîche, servi de haut. Une théière à partager.',
        },
        price: 15,
        tags: ['chef'],
      },
      {
        id: 'berber-coffee',
        name: { en: 'Spiced Berber coffee', fr: 'Café berbère aux épices' },
        description: {
          en: 'Coffee brewed with cinnamon, ginger, cardamom, black pepper and nutmeg.',
          fr: 'Café infusé à la cannelle, au gingembre, à la cardamome, au poivre noir et à la muscade.',
        },
        price: 20,
        tags: ['chef'],
        art: 'cup',
      },
      {
        id: 'nous-nous',
        name: { en: 'Nous-nous coffee', fr: 'Café nous-nous' },
        description: {
          en: 'Half espresso, half steamed milk, served in a glass.',
          fr: 'Moitié café, moitié lait chaud, servi dans un verre.',
        },
        price: 15,
        allergens: ['milk'],
        art: 'cup',
      },
      {
        id: 'orange-juice',
        name: { en: 'Fresh orange juice', fr: 'Jus d’orange frais' },
        description: { en: 'Squeezed to order.', fr: 'Pressé minute.' },
        price: 15,
        art: 'glass',
      },
      {
        id: 'strawberry-juice',
        name: { en: 'Strawberry juice', fr: 'Jus de fraise' },
        description: {
          en: 'Fresh strawberries blended to order.',
          fr: 'Fraises fraîches mixées minute.',
        },
        price: 20,
        note: { en: 'In season', fr: 'En saison' },
        art: 'glass',
      },
      {
        id: 'avocado-juice',
        name: { en: 'Avocado smoothie', fr: 'Jus d’avocat' },
        description: {
          en: 'Avocado blended with milk, a little sugar and orange-blossom water.',
          fr: 'Avocat mixé au lait, un peu de sucre et d’eau de fleur d’oranger.',
        },
        price: 25,
        allergens: ['milk'],
        art: 'glass',
      },
      {
        id: 'water',
        name: { en: 'Mineral water', fr: 'Eau minérale' },
        description: { en: 'Still or sparkling.', fr: 'Plate ou gazeuse.' },
        price: 10,
        art: 'bottle',
      },
    ],
  },
]
