import type { Allergen, GoodToKnow, Lang, Tag, Text } from '../data/menu'
import { RESTAURANT } from '../data/menu'

export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'fr', label: 'FR', name: 'Français' },
]

const UI = {
  en: {
    table: 'Table',
    language: 'Language',
    categories: 'Menu sections',
    search: 'Search',
    searchPlaceholder: 'Search a dish or an ingredient',
    closeSearch: 'Close search',
    clear: 'Clear',
    filters: 'Show only',
    featured: 'House favourites',
    results: (n: number) => (n === 1 ? '1 dish' : `${n} dishes`),
    noResults: 'No dish matches your search.',
    resetFilters: 'Show all dishes',
    serves: (n: number) => `For ${n}`,
    allergens: 'Allergens',
    noAllergens: 'No major allergens listed.',
    allergyNote: 'Allergies or dietary needs? Please tell your waiter before ordering.',
    close: 'Close',
    hours: 'Opening hours',
    address: 'Address',
    call: 'Call us',
    location: 'Where we are',
    goodToKnow: 'Good to know',
    instagram: 'Follow us on Instagram',
    review: 'Enjoyed your visit? Leave us a review on Tripadvisor',
    madeWith: 'Menu by Smart Menu',
    view3d: 'Can be seen in 3D on your table',
    viewOnTable: 'View on my table',
    preparing3d: 'Preparing the 3D dish…',
    arHint: 'Point your phone at your table to place it.',
    realSize: (cm: number) => `Real size: ${cm} cm across`,
    noAr: 'This phone can’t place the dish on your table, but you can turn it above with your finger.',
    arDesktop: 'Open this menu on your phone to see the dish on your table.',
    arFailed: 'The camera view didn’t open. You can still turn the dish above with your finger.',
    arFailedAndroid: 'The camera view didn’t open on this phone. It needs Google Play Services for AR and the Google app, both up to date. If this menu opened inside another app, open it in Chrome. Meanwhile, turn the dish above with your finger.',
    getArServices: 'Get it on Google Play',
    model3dAlt: (name: string) => `3D model of ${name}`,
    load3dFailed: 'The 3D dish couldn’t load. Check your connection and try again.',
    retry: 'Try again',
    dragToTurn: 'Drag to turn',
  },
  fr: {
    table: 'Table',
    language: 'Langue',
    categories: 'Rubriques du menu',
    search: 'Rechercher',
    searchPlaceholder: 'Chercher un plat ou un ingrédient',
    closeSearch: 'Fermer la recherche',
    clear: 'Effacer',
    filters: 'Afficher seulement',
    featured: 'Nos coups de cœur',
    results: (n: number) => (n <= 1 ? `${n} plat` : `${n} plats`),
    noResults: 'Aucun plat ne correspond à votre recherche.',
    resetFilters: 'Voir tous les plats',
    serves: (n: number) => `Pour ${n}`,
    allergens: 'Allergènes',
    noAllergens: 'Aucun allergène majeur indiqué.',
    allergyNote: 'Allergies ou régime particulier ? Prévenez votre serveur avant de commander.',
    close: 'Fermer',
    hours: 'Horaires',
    address: 'Adresse',
    call: 'Nous appeler',
    location: 'Où nous trouver',
    goodToKnow: 'Bon à savoir',
    instagram: 'Suivez-nous sur Instagram',
    review: 'Vous avez aimé\u202f? Laissez-nous un avis sur Tripadvisor',
    madeWith: 'Menu par Smart Menu',
    view3d: 'Visible en 3D sur votre table',
    viewOnTable: 'Voir sur ma table',
    preparing3d: 'Préparation du plat en 3D…',
    arHint: 'Pointez votre téléphone vers la table pour le poser.',
    realSize: (cm: number) => `Taille réelle\u202f: ${cm} cm de large`,
    noAr: 'Ce téléphone ne peut pas poser le plat sur votre table, mais vous pouvez le faire tourner ci-dessus du bout du doigt.',
    arDesktop: 'Ouvrez cette carte sur votre téléphone pour voir le plat sur votre table.',
    arFailed: 'La caméra ne s’est pas ouverte. Vous pouvez toujours faire tourner le plat ci-dessus du bout du doigt.',
    arFailedAndroid: 'La caméra ne s’est pas ouverte sur ce téléphone. Il faut les Services Google Play pour la RA et l’appli Google, à jour. Si la carte s’est ouverte dans une autre appli, ouvrez-la dans Chrome. En attendant, faites tourner le plat ci-dessus du bout du doigt.',
    getArServices: 'L’installer depuis Google Play',
    model3dAlt: (name: string) => `Modèle 3D\u202f: ${name}`,
    load3dFailed: 'Le plat en 3D n’a pas pu se charger. Vérifiez votre connexion et réessayez.',
    retry: 'Réessayer',
    dragToTurn: 'Glissez pour tourner',
  },
} satisfies Record<Lang, unknown>

export type UiStrings = (typeof UI)['en']

export function ui(lang: Lang): UiStrings {
  return UI[lang]
}

export const TAG_LABELS: Record<Tag, Text> = {
  vegetarian: { en: 'Vegetarian', fr: 'Végétarien' },
  spicy: { en: 'Spicy', fr: 'Épicé' },
  chef: { en: 'House favourite', fr: 'Coup de cœur' },
}

export const GOOD_TO_KNOW_LABELS: Record<GoodToKnow, Text> = {
  cash: { en: 'Cash only', fr: 'Espèces uniquement' },
  wifi: { en: 'Free Wi-Fi', fr: 'Wi-Fi gratuit' },
  dogs: { en: 'Dogs welcome', fr: 'Chiens bienvenus' },
  reservations: { en: 'Reservations accepted', fr: 'Réservation possible' },
}

export const ALLERGEN_LABELS: Record<Allergen, Text> = {
  gluten: { en: 'Gluten', fr: 'Gluten' },
  eggs: { en: 'Eggs', fr: 'Œufs' },
  milk: { en: 'Milk', fr: 'Lait' },
  nuts: { en: 'Nuts', fr: 'Fruits à coque' },
  peanuts: { en: 'Peanuts', fr: 'Arachides' },
  sesame: { en: 'Sesame', fr: 'Sésame' },
  fish: { en: 'Fish', fr: 'Poisson' },
  shellfish: { en: 'Shellfish', fr: 'Crustacés' },
  celery: { en: 'Celery', fr: 'Céleri' },
  sulphites: { en: 'Sulphites', fr: 'Sulfites' },
}

export function formatPrice(price: number, lang: Lang): string {
  const n = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(price)
  // non-breaking space keeps "85 DH" on one line
  return `${n} ${RESTAURANT.currency[lang]}`
}

/** Lower-case, accent-free text for search matching. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ')
    .toLowerCase()
}

const STORAGE_KEY = 'smart-menu:lang'

function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'fr'
}

/** Read a value from the page's query string or hash (`?table=12` or `#table=12`). */
export function readParam(name: string): string | null {
  try {
    const fromQuery = new URLSearchParams(window.location.search).get(name)
    if (fromQuery) return fromQuery
    const hash = window.location.hash.replace(/^#\/?/, '')
    return new URLSearchParams(hash).get(name)
  } catch {
    return null
  }
}

/** Language from the link, then the guest's last choice, then the phone's language. */
export function initialLang(): Lang {
  const fromLink = readParam('lang')
  if (isLang(fromLink)) return fromLink
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (isLang(saved)) return saved
  } catch {
    /* storage unavailable */
  }
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const tag of preferred) {
    const base = tag?.slice(0, 2).toLowerCase()
    if (isLang(base)) return base
  }
  return 'en'
}

export function rememberLang(lang: Lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* storage unavailable */
  }
}

/** Table number from the QR link, e.g. `menu.html?table=12`. */
export function initialTable(): string | null {
  const value = readParam('table') ?? readParam('t')
  if (!value) return null
  const clean = value.trim().slice(0, 8)
  return /^[\w-]+$/.test(clean) ? clean : null
}
