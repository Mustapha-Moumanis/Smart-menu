import { Info, X } from 'lucide-react'
import { AnimatePresence, motion, useDragControls, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { Category, Dish, Lang } from '../../data/menu'
import { ALLERGEN_LABELS, formatPrice, ui } from '../i18n'
import { TagPill } from './DishCard'
import { DishModelView, ViewOnTable, useDishModel } from './DishModel'
import { DishImage } from './decor'

export interface OpenDish {
  dish: Dish
  category: Category
}

interface Props {
  lang: Lang
  open: OpenDish | null
  onClose: () => void
}

export function DishSheet({ lang, open, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      html.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && <Sheet key={open.dish.id} lang={lang} item={open} onClose={onClose} />}
    </AnimatePresence>
  )
}

function Sheet({ lang, item, onClose }: { lang: Lang; item: OpenDish; onClose: () => void }) {
  const { dish, category } = item
  const t = ui(lang)
  const drag = useDragControls()
  const reduced = useReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)
  const titleId = `dish-${dish.id}-title`
  const model3d = useDishModel(dish.model, dish.id)

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <motion.div
        className="absolute inset-0 bg-[#0e1a14]/55"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] bg-paper shadow-2xl sm:rounded-[28px]"
        initial={reduced ? { opacity: 0 } : { y: '100%' }}
        animate={reduced ? { opacity: 1 } : { y: 0 }}
        exit={reduced ? { opacity: 0 } : { y: '100%' }}
        transition={{ type: 'spring', damping: 32, stiffness: 340 }}
        drag="y"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.8 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 110 || info.velocity.y > 600) onClose()
        }}
      >
        {/* picture doubles as the drag handle; a 3D dish turns under the finger instead */}
        <div
          className={`relative shrink-0 select-none ${dish.model ? '' : 'touch-none'}`}
          onPointerDown={dish.model ? undefined : (e) => drag.start(e)}
        >
          <div className={`${dish.model ? 'aspect-[4/3]' : 'aspect-[16/10]'} w-full overflow-hidden`}>
            {dish.model ? (
              <DishModelView state={model3d} dish={dish} category={category} lang={lang} />
            ) : (
              <DishImage dish={dish} category={category} aspect={1.6} tile={22} medallion={24} />
            )}
          </div>
          {dish.model && (
            <div className="absolute inset-x-0 top-0 h-10 touch-none" onPointerDown={(e) => drag.start(e)} />
          )}
          <span className="pointer-events-none absolute top-2.5 left-1/2 h-1.5 w-11 -translate-x-1/2 rounded-full bg-white/80 shadow-sm ring-1 ring-black/5" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={t.close}
            className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-paper/95 text-ink shadow-md ring-1 ring-black/5 outline-none focus-visible:ring-2 focus-visible:ring-zellige"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain px-6 pt-5 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
          <p className="text-[12px] font-semibold tracking-[0.16em] text-brass uppercase">
            {category.name[lang]}
          </p>
          <div className="mt-1.5 flex items-start justify-between gap-4">
            <h2 id={titleId} className="font-display text-[1.7rem] leading-tight font-semibold">
              {dish.name[lang]}
            </h2>
            <p className="shrink-0 pt-1 text-[1.15rem] font-semibold tabular-nums text-zellige-deep">
              {formatPrice(dish.price, lang)}
            </p>
          </div>

          {(dish.tags?.length || (dish.serves ?? 0) > 1 || dish.note) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {dish.note && (
                <span className="rounded-full bg-[#f6e0d6] px-2.5 py-1 text-[12.5px] font-semibold text-terracotta">
                  {dish.note[lang]}
                </span>
              )}
              {dish.serves && dish.serves > 1 && (
                <span className="rounded-full bg-cream px-2.5 py-1 text-[12.5px] font-semibold text-ink/80 ring-1 ring-line">
                  {t.serves(dish.serves)}
                </span>
              )}
              {dish.tags?.map((tag) => <TagPill key={tag} tag={tag} lang={lang} />)}
            </div>
          )}

          {dish.model && <ViewOnTable state={model3d} lang={lang} />}

          <p className="mt-4 text-[15.5px] leading-relaxed text-ink/85">{dish.description[lang]}</p>

          <div className="mt-6 border-t border-line pt-5">
            <h3 className="text-[13px] font-semibold tracking-[0.12em] text-muted uppercase">
              {t.allergens}
            </h3>
            {dish.allergens?.length ? (
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {dish.allergens.map((a) => (
                  <li
                    key={a}
                    className="rounded-lg bg-cream px-2.5 py-1 text-[13px] font-medium text-ink/85 ring-1 ring-line"
                  >
                    {ALLERGEN_LABELS[a][lang]}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[14px] text-muted">{t.noAllergens}</p>
            )}
            <p className="mt-4 flex gap-2 rounded-xl bg-cream/70 p-3 text-[13px] leading-snug text-ink/75">
              <Info className="mt-px size-4 shrink-0 text-brass" aria-hidden="true" />
              {t.allergyNote}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
