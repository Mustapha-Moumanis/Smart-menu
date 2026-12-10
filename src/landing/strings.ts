import type { Lang } from '../data/menu'
import type { FocusTarget } from '../store/landing'

const STRINGS = {
  en: {
    headline: 'A garden in the heart of the Fès medina',
    seeMenu: 'See the menu',
    reviews: 'Reviews on Tripadvisor',
    views: { overview: 'Table', phone: 'Menu', stand: 'QR code', tea: 'Mint tea' } as Record<FocusTarget, string>,
    viewLabel: 'Camera view',
    hint: 'Drag to look around · Scroll to zoom · Click an object',
    loading: 'Setting the table…',
    ourMenu: 'Our menu',
    browse: 'What’s on the table',
    pick: 'Pick a section and it appears on the phone.',
    fullMenu: 'Open the full menu',
    scan: 'At the restaurant? Scan the code on your table.',
    showQr: 'Show the QR code',
    instagram: 'Instagram',
    menuNav: 'Menu',
    language: 'Language',
  },
  fr: {
    headline: 'Un jardin au cœur de la médina de Fès',
    seeMenu: 'Voir la carte',
    reviews: 'Avis sur Tripadvisor',
    views: { overview: 'Table', phone: 'Carte', stand: 'QR code', tea: 'Thé à la menthe' } as Record<FocusTarget, string>,
    viewLabel: 'Vue de la caméra',
    hint: 'Glissez pour tourner · Molette pour zoomer · Cliquez un objet',
    loading: 'On dresse la table…',
    ourMenu: 'Notre carte',
    browse: 'Ce qui vous attend',
    pick: 'Choisissez une rubrique, elle s’affiche sur le téléphone.',
    fullMenu: 'Ouvrir la carte complète',
    scan: 'Au restaurant ? Scannez le code sur votre table.',
    showQr: 'Voir le QR code',
    instagram: 'Instagram',
    menuNav: 'Carte',
    language: 'Langue',
  },
} satisfies Record<Lang, unknown>

export function landing(lang: Lang) {
  return STRINGS[lang]
}
