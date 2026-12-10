import { Flame, Heart, Leaf, type LucideIcon } from 'lucide-react'
import type { Category, Dish, Lang, Tag } from '../../data/menu'
import { TAG_LABELS, formatPrice, ui } from '../i18n'
import { ModelChip } from './DishModel'
import { DishImage } from './decor'

export const TAG_STYLE: Record<Tag, { icon: LucideIcon; tone: string }> = {
  vegetarian: { icon: Leaf, tone: 'bg-[#e3eedd] text-[#2f6b3a]' },
  spicy: { icon: Flame, tone: 'bg-[#f6e0d6] text-terracotta' },
  chef: { icon: Heart, tone: 'bg-[#f2e7cc] text-[#8a6a26]' },
}

/** Small round badge with an icon; the label is read by screen readers. */
export function TagIcon({ tag, lang }: { tag: Tag; lang: Lang }) {
  const { icon: Icon, tone } = TAG_STYLE[tag]
  const label = TAG_LABELS[tag][lang]
  return (
    <span title={label} className={`grid size-6 place-items-center rounded-full ${tone}`}>
      <Icon className="size-3.5" strokeWidth={2} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  )
}

/** Badge with icon and text, for the dish details and the filters. */
export function TagPill({ tag, lang }: { tag: Tag; lang: Lang }) {
  const { icon: Icon, tone } = TAG_STYLE[tag]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-semibold ${tone}`}>
      <Icon className="size-3.5" strokeWidth={2} aria-hidden="true" />
      {TAG_LABELS[tag][lang]}
    </span>
  )
}

interface CardProps {
  dish: Dish
  category: Category
  lang: Lang
  onOpen: (dish: Dish, category: Category, from: HTMLElement) => void
}

export function DishCard({ dish, category, lang, onOpen }: CardProps) {
  const t = ui(lang)
  return (
    <li>
      <button
        type="button"
        onClick={(e) => onOpen(dish, category, e.currentTarget)}
        className="group flex w-full gap-4 py-4 text-left outline-none focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-zellige/40"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-[17.5px] leading-snug font-semibold text-ink">
            {dish.name[lang]}
          </span>
          {dish.note && (
            <span className="mt-0.5 text-[12.5px] font-semibold text-terracotta">{dish.note[lang]}</span>
          )}
          <span className="mt-1 line-clamp-2 text-[13.5px] leading-relaxed text-muted">
            {dish.description[lang]}
          </span>
          <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-2.5">
            <span className="mr-1 text-[15.5px] font-semibold tabular-nums text-zellige-deep">
              {formatPrice(dish.price, lang)}
            </span>
            {dish.serves && dish.serves > 1 && (
              <span className="rounded-full bg-cream px-2 py-0.5 text-[12px] font-medium text-ink/75 ring-1 ring-line">
                {t.serves(dish.serves)}
              </span>
            )}
            {dish.tags?.map((tag) => <TagIcon key={tag} tag={tag} lang={lang} />)}
          </span>
        </span>
        <span className="relative size-[6.25rem] shrink-0 self-center overflow-hidden rounded-2xl shadow-[0_1px_2px_rgb(0_0_0/0.08)] ring-1 ring-black/5 transition-transform duration-200 group-active:scale-[0.97]">
          <DishImage dish={dish} category={category} />
          {dish.model && <ModelChip lang={lang} />}
        </span>
      </button>
    </li>
  )
}

interface FeaturedProps {
  lang: Lang
  items: { dish: Dish; category: Category }[]
  onOpen: CardProps['onOpen']
}

export function Featured({ lang, items, onOpen }: FeaturedProps) {
  const t = ui(lang)
  if (!items.length) return null
  return (
    <section aria-labelledby="featured-title" className="pt-7">
      <div className="mx-auto flex max-w-xl items-center gap-2 px-5">
        <Heart className="size-[18px] fill-brass/20 text-brass" aria-hidden="true" />
        <h2 id="featured-title" className="font-display text-[19px] font-semibold">
          {t.featured}
        </h2>
      </div>
      <div className="no-scrollbar mx-auto max-w-xl snap-x snap-mandatory overflow-x-auto scroll-px-5">
        <ul className="flex w-max gap-3 px-5 pt-3 pb-1">
          {items.map(({ dish, category }) => (
            <li key={dish.id} className="w-[11.5rem] snap-start">
              <button
                type="button"
                onClick={(e) => onOpen(dish, category, e.currentTarget)}
                className="group block w-full text-left outline-none focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-zellige/40"
              >
                <span className="relative block aspect-[5/4] overflow-hidden rounded-2xl shadow-[0_1px_2px_rgb(0_0_0/0.08)] ring-1 ring-black/5 transition-transform duration-200 group-active:scale-[0.98]">
                  <DishImage dish={dish} category={category} aspect={1.25} tile={24} medallion={25} />
                  {dish.model && <ModelChip lang={lang} />}
                </span>
                <span className="mt-2 line-clamp-2 block font-display text-[15.5px] leading-snug font-semibold">
                  {dish.name[lang]}
                </span>
                <span className="mt-1 flex items-center gap-1.5">
                  <span className="text-[14px] font-semibold tabular-nums text-zellige-deep">
                    {formatPrice(dish.price, lang)}
                  </span>
                  {dish.serves && dish.serves > 1 && (
                    <span className="rounded-full bg-cream px-2 py-0.5 text-[11.5px] font-medium text-ink/75 ring-1 ring-line">
                      {ui(lang).serves(dish.serves)}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
