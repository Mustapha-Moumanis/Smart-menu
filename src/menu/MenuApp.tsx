import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Category, Dish, Lang, Tag } from '../data/menu'
import { MENU, RESTAURANT } from '../data/menu'
import { CategoryBar } from './components/CategoryBar'
import { DishCard, Featured, TAG_STYLE } from './components/DishCard'
import { takeArReturn } from './ar'
import { DishSheet, type OpenDish } from './components/DishSheet'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { StarDot } from './components/decor'
import { TAG_LABELS, initialLang, initialTable, normalize, rememberLang, ui } from './i18n'

const FILTER_TAGS: Tag[] = ['vegetarian', 'spicy', 'chef']

// every text of a dish in both languages, so "poulet" finds the chicken in English too
const SEARCH_INDEX = new Map<string, string>(
  MENU.flatMap((c) =>
    c.dishes.map((d) => [
      d.id,
      normalize(
        [d.name.en, d.name.fr, d.description.en, d.description.fr, c.name.en, c.name.fr].join(' '),
      ),
    ]),
  ),
)

function matches(dish: Dish, tokens: string[], tags: Tag[]) {
  if (tags.some((t) => !dish.tags?.includes(t))) return false
  const text = SEARCH_INDEX.get(dish.id) ?? ''
  return tokens.every((tok) => text.includes(tok))
}

/** The dish to show again when a failed AR launch (or a retry) reloaded the page. */
function reopenAfterAr(): OpenDish | null {
  const id = takeArReturn()
  for (const category of MENU) {
    const dish = category.dishes.find((d) => d.id === id)
    if (dish) return { dish, category }
  }
  return null
}

export default function MenuApp() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [table] = useState(initialTable)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [tags, setTags] = useState<Tag[]>([])
  const [open, setOpen] = useState<OpenDish | null>(reopenAfterAr)
  const opener = useRef<HTMLElement | null>(null)
  const barAnchor = useRef<HTMLDivElement>(null)
  const t = ui(lang)

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = `${RESTAURANT.name} · Menu`
    rememberLang(lang)
  }, [lang])

  const tokens = useMemo(() => normalize(query).split(/\s+/).filter(Boolean), [query])
  const filtering = tokens.length > 0 || tags.length > 0

  const sections: Category[] = useMemo(
    () =>
      MENU.map((c) => ({ ...c, dishes: c.dishes.filter((d) => matches(d, tokens, tags)) })).filter(
        (c) => c.dishes.length > 0,
      ),
    [tokens, tags],
  )
  const resultCount = sections.reduce((n, c) => n + c.dishes.length, 0)

  const featured = useMemo(
    () => MENU.flatMap((c) => c.dishes.filter((d) => d.tags?.includes('chef')).map((d) => ({ dish: d, category: c }))),
    [],
  )

  const active = useActiveSection(sections.map((c) => c.id))

  /** Bring the bar to the top of the screen; `always` also scrolls down to it from the header. */
  const scrollToBar = useCallback((always = false) => {
    const el = barAnchor.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    if (always || window.scrollY > top) {
      window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    }
  }, [])

  const selectSection = useCallback(
    (id: string) => {
      active.lock(id)
      const el = document.getElementById(`section-${id}`)
      el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
    },
    [active],
  )

  const openDish = useCallback((dish: Dish, category: Category, from: HTMLElement) => {
    opener.current = from
    setOpen({ dish, category })
  }, [])

  const closeDish = useCallback(() => setOpen(null), [])

  // give focus back to the dish that was tapped, once the page is no longer inert
  useEffect(() => {
    if (open || !opener.current) return
    opener.current.focus({ preventScroll: true })
    opener.current = null
  }, [open])

  const toggleTag = (tag: Tag) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]))
    scrollToBar()
  }

  const resetAll = () => {
    setQuery('')
    setTags([])
    setSearchOpen(false)
  }

  return (
    <>
      <div inert={open !== null} className="min-h-dvh">
        <Hero lang={lang} table={table} onLang={setLang} />

        <div ref={barAnchor} />
        <CategoryBar
          lang={lang}
          categories={sections}
          active={active.id}
          onSelect={selectSection}
          searchOpen={searchOpen}
          query={query}
          onQuery={(q) => {
            setQuery(q)
            scrollToBar()
          }}
          onSearchOpen={(value) => {
            setSearchOpen(value)
            if (!value) setQuery('')
            else scrollToBar(true)
          }}
        />

        {/* at least a screen tall, so the bar can reach the top even with few results */}
        <main className="min-h-[calc(100dvh-var(--bar-h))]">
          {/* filters, which also explain the badges */}
          <div className="mx-auto max-w-xl pt-5">
            <div
              className="no-scrollbar flex items-center gap-2 overflow-x-auto px-5 py-0.5"
              role="group"
              aria-label={t.filters}
            >
              {FILTER_TAGS.map((tag) => {
                const on = tags.includes(tag)
                const { icon: Icon, tone } = TAG_STYLE[tag]
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleTag(tag)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full py-1.5 pr-3 pl-1.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                      on
                        ? 'bg-zellige text-paper ring-1 ring-zellige'
                        : 'bg-paper text-ink/80 ring-1 ring-line hover:bg-cream'
                    }`}
                  >
                    <span className={`grid size-6 place-items-center rounded-full ${on ? 'bg-paper/15 text-paper' : tone}`}>
                      <Icon className="size-3.5" strokeWidth={2} aria-hidden="true" />
                    </span>
                    {TAG_LABELS[tag][lang]}
                  </button>
                )
              })}
            </div>
            {filtering && (
              <p className="mt-4 px-5 text-[13.5px] text-muted" aria-live="polite">
                {t.results(resultCount)}
              </p>
            )}
          </div>

          {!filtering && <Featured lang={lang} items={featured} onOpen={openDish} />}

          <div className="mx-auto max-w-xl px-5">
            {sections.map((c) => (
              <section key={c.id} id={`section-${c.id}`} data-section={c.id} aria-labelledby={`title-${c.id}`} className="menu-section pt-9">
                <div className="flex items-center gap-2.5">
                  <StarDot className="text-brass" />
                  <h2 id={`title-${c.id}`} className="font-display text-[1.6rem] leading-none font-semibold tracking-tight">
                    {c.name[lang]}
                  </h2>
                  <span className="ml-1 h-px flex-1 bg-line" />
                </div>
                {c.intro && !filtering && (
                  <p className="font-display mt-2 text-[14.5px] text-muted italic">{c.intro[lang]}</p>
                )}
                <ul className="mt-1 divide-y divide-line">
                  {c.dishes.map((d) => (
                    <DishCard key={d.id} dish={d} category={c} lang={lang} onOpen={openDish} />
                  ))}
                </ul>
              </section>
            ))}

            {sections.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-[15px] text-muted">{t.noResults}</p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-4 rounded-full bg-zellige px-5 py-2.5 text-[14px] font-semibold text-paper"
                >
                  {t.resetFilters}
                </button>
              </div>
            )}
          </div>
        </main>

        <Footer lang={lang} />
      </div>

      <DishSheet lang={lang} open={open} onClose={closeDish} />
    </>
  )
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

/**
 * Which menu section is under the sticky bar. After a tab tap the chosen
 * section stays active until the smooth scroll has settled.
 */
function useActiveSection(ids: string[]) {
  const [id, setId] = useState<string | null>(ids[0] ?? null)
  const lockedUntil = useRef(0)
  const key = ids.join('|')

  useEffect(() => {
    const list = key ? key.split('|') : []
    let frame = 0
    const update = () => {
      frame = 0
      if (performance.now() < lockedUntil.current) return
      const bar = parseFloat(getComputedStyle(document.documentElement).fontSize) * 3.5
      const line = bar + 24
      let current = list[0] ?? null
      for (const sid of list) {
        const el = document.getElementById(`section-${sid}`)
        if (el && el.getBoundingClientRect().top <= line) current = sid
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom && list.length) {
        const lastEl = document.getElementById(`section-${list[list.length - 1]}`)
        if (lastEl && lastEl.getBoundingClientRect().top < window.innerHeight) current = list[list.length - 1]
      }
      setId(current)
    }
    const onScroll = () => {
      if (performance.now() < lockedUntil.current) {
        // keep the lock while the smooth scroll is still moving
        lockedUntil.current = performance.now() + 160
        return
      }
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [key])

  return useMemo(
    () => ({
      id,
      lock(next: string) {
        setId(next)
        lockedUntil.current = performance.now() + 700
      },
    }),
    [id],
  )
}
