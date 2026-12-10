import { Suspense, lazy, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, MapPin, Mouse, QrCode } from 'lucide-react'
import { MENU, RESTAURANT } from '../data/menu'
import { menuHref } from '../lib/links'
import { GOOD_TO_KNOW_LABELS, formatPrice } from '../menu/i18n'
import { TagIcon } from '../menu/components/DishCard'
import { DiamondBand, DishImage, GOOD_TO_KNOW_ICONS } from '../menu/components/decor'
import { useLanding, type FocusTarget } from '../store/landing'
import { GardenBackdrop } from './Garden'
import { landing } from './strings'

const Scene = lazy(() => import('../components/three/Scene').then((m) => ({ default: m.Scene })))

const VIEWS: FocusTarget[] = ['overview', 'phone', 'stand', 'tea']

const isWide = () => window.matchMedia('(min-width: 1024px)').matches

function ViewSwitcher() {
  const lang = useLanding((s) => s.lang)
  const focus = useLanding((s) => s.focus)
  const setFocus = useLanding((s) => s.setFocus)
  const t = landing(lang)
  return (
    <div className="pointer-events-auto max-w-full overflow-x-auto rounded-full [scrollbar-width:none]">
      <div
        role="tablist"
        aria-label={t.viewLabel}
        className="flex w-max gap-1 rounded-full bg-black/40 p-1 ring-1 ring-white/10 backdrop-blur-md"
      >
        {VIEWS.map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={focus === v}
            onClick={() => setFocus(v)}
            className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
              focus === v ? 'text-zellige-deep' : 'text-paper/75 hover:text-paper'
            }`}
          >
            {focus === v && (
              <motion.span
                layoutId="view-pill"
                className="absolute inset-0 rounded-full bg-paper"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
              />
            )}
            <span className="relative">{t.views[v]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Heading() {
  const lang = useLanding((s) => s.lang)
  // On desktop the headline floats over the canvas; step aside while a close-up is shown.
  const inspecting = useLanding((s) => s.focus !== 'overview')
  const t = landing(lang)
  const notes = RESTAURANT.goodToKnow.filter((k) => k !== 'reservations')
  return (
    <div
      className={`pointer-events-none relative z-10 px-5 pt-8 transition-all duration-500 sm:px-8 lg:absolute lg:top-10 lg:left-10 lg:max-w-[27rem] lg:p-0 ${
        inspecting ? 'lg:-translate-y-3 lg:opacity-0' : ''
      }`}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="inline-flex items-center gap-1.5 text-[13.5px] text-paper/70">
          <MapPin className="size-3.5 text-brass-soft" aria-hidden="true" />
          {RESTAURANT.location[lang]}
        </p>
        <h1 className="font-display mt-3 text-[2.35rem] leading-[1.04] font-medium tracking-tight text-paper sm:text-5xl lg:text-[2.9rem] xl:text-[3.1rem]">
          {t.headline}
        </h1>
        <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-paper/75">{RESTAURANT.about[lang]}</p>
        <div className={`mt-6 flex flex-wrap gap-2.5 ${inspecting ? 'lg:pointer-events-none' : 'pointer-events-auto'}`}>
          <a
            href={menuHref({ lang })}
            className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-[15px] font-semibold text-zellige-deep shadow-lg shadow-black/20 transition hover:bg-white"
          >
            {t.seeMenu}
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
          {RESTAURANT.tripadvisor && (
            <a
              href={RESTAURANT.tripadvisor}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full px-5 py-3 text-[15px] font-medium text-paper ring-1 ring-paper/25 transition hover:bg-paper/10"
            >
              {t.reviews}
            </a>
          )}
        </div>
        {/* on desktop these notes are in the footer, keeping the table clear */}
        <ul className="mt-5 flex flex-wrap gap-1.5 lg:hidden">
          {notes.map((k) => {
            const Icon = GOOD_TO_KNOW_ICONS[k]
            return (
              <li
                key={k}
                className="inline-flex items-center gap-1.5 rounded-full bg-paper/[0.08] px-2.5 py-1 text-[12.5px] text-paper/85 ring-1 ring-paper/12"
              >
                <Icon className="size-3.5 text-brass-soft" aria-hidden="true" />
                {GOOD_TO_KNOW_LABELS[k][lang]}
              </li>
            )
          })}
        </ul>
      </motion.div>
    </div>
  )
}

function SceneFallback() {
  const lang = useLanding((s) => s.lang)
  return (
    <div className="absolute inset-0 grid place-items-center">
      <p className="text-sm text-paper/60">{landing(lang).loading}</p>
    </div>
  )
}

function MenuPanel() {
  const lang = useLanding((s) => s.lang)
  const category = useLanding((s) => s.category)
  const setCategory = useLanding((s) => s.setCategory)
  const setFocus = useLanding((s) => s.setFocus)
  const t = landing(lang)
  const cat = MENU.find((c) => c.id === category) ?? MENU[0]

  const showQr = () => {
    setFocus('stand')
    if (!isWide()) document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <aside aria-labelledby="panel-title" className="relative bg-paper text-ink lg:flex lg:h-full lg:min-h-0 lg:flex-col">
      <DiamondBand className="block" />
      <div className="thin-scroll px-5 pt-7 pb-6 sm:px-8 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-7">
        <p className="text-[12px] font-semibold tracking-[0.18em] text-brass uppercase">{t.ourMenu}</p>
        <h2 id="panel-title" className="font-display mt-1.5 text-[1.75rem] leading-tight font-semibold">
          {t.browse}
        </h2>
        <p className="mt-1 text-[14px] text-muted">{t.pick}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {MENU.map((c) => {
            const active = c.id === cat.id
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(c.id, isWide())}
                className={`rounded-full px-3 py-1.5 text-[13.5px] font-medium transition-colors ${
                  active ? 'bg-zellige text-paper' : 'bg-cream text-ink/75 ring-1 ring-line hover:text-ink'
                }`}
              >
                {c.name[lang]}
              </button>
            )
          })}
        </div>

        <motion.ul
          key={`${cat.id}-${lang}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-4 divide-y divide-line"
        >
          {cat.dishes.map((d) => (
            <li key={d.id} className="flex gap-3.5 py-3.5">
              <span className="size-14 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/5">
                <DishImage dish={d} category={cat} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-[16.5px] leading-snug font-semibold">{d.name[lang]}</span>
                  <span className="shrink-0 text-[14.5px] font-semibold whitespace-nowrap tabular-nums text-zellige-deep">
                    {formatPrice(d.price, lang)}
                  </span>
                </span>
                <span className="mt-0.5 line-clamp-2 block text-[13px] leading-relaxed text-muted">
                  {d.description[lang]}
                </span>
                {d.tags && d.tags.length > 0 && (
                  <span className="mt-1.5 flex gap-1">
                    {d.tags.map((tag) => (
                      <TagIcon key={tag} tag={tag} lang={lang} />
                    ))}
                  </span>
                )}
              </span>
            </li>
          ))}
        </motion.ul>
      </div>

      <div className="border-t border-line bg-cream/70 px-5 py-4 sm:px-8 lg:px-7">
        <a
          href={menuHref({ lang })}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-zellige px-5 py-3.5 text-[15px] font-semibold text-paper transition hover:bg-zellige-deep"
        >
          {t.fullMenu}
          <ArrowRight className="size-4" aria-hidden="true" />
        </a>
        <p className="mt-3 text-center text-[13px] leading-snug text-muted">
          <QrCode className="mr-1 inline size-3.5 align-[-2px]" aria-hidden="true" />
          {t.scan}{' '}
          <button type="button" onClick={showQr} className="font-medium text-zellige underline underline-offset-2">
            {t.showQr}
          </button>
        </p>
      </div>
    </aside>
  )
}

/** The landing page's one section: the zellige table in the garden, with the real menu. */
export function GardenSection() {
  const lang = useLanding((s) => s.lang)
  const t = landing(lang)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <section
      aria-label={RESTAURANT.name}
      className="lg:grid lg:h-[calc(100dvh-4rem)] lg:min-h-[680px] lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_460px]"
    >
      <div id="stage" className="relative flex flex-col overflow-hidden lg:block lg:h-full">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(55% 50% at 58% 66%, rgb(217 191 134 / 0.16), transparent 72%), radial-gradient(90% 85% at 55% 50%, #1c4a36 0%, #0b241a 80%)',
          }}
        />
        <Heading />
        <div className="relative h-[52vh] min-h-[340px] sm:h-[62vh] lg:absolute lg:inset-0 lg:h-auto">
          <GardenBackdrop />
          {ready && (
            <Suspense fallback={<SceneFallback />}>
              <Scene />
            </Suspense>
          )}
        </div>
        <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-end justify-between gap-4 sm:right-8 sm:left-8 lg:right-10 lg:bottom-8 lg:left-10">
          <ViewSwitcher />
          <p className="hidden items-center gap-2 rounded-full bg-night/70 px-3.5 py-2 text-xs text-paper/80 ring-1 ring-white/10 backdrop-blur-md xl:flex">
            <Mouse className="size-3.5" aria-hidden="true" />
            {t.hint}
          </p>
        </div>
      </div>
      <MenuPanel />
    </section>
  )
}
