import { Search, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Category, Lang } from '../../data/menu'
import { ui } from '../i18n'

interface Props {
  lang: Lang
  categories: Category[]
  active: string | null
  onSelect: (id: string) => void
  searchOpen: boolean
  query: string
  onQuery: (q: string) => void
  onSearchOpen: (open: boolean) => void
}

export function CategoryBar({
  lang,
  categories,
  active,
  onSelect,
  searchOpen,
  query,
  onQuery,
  onSearchOpen,
}: Props) {
  const t = ui(lang)
  const navRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // keep the active tab visible in the scrolling tab row
  useEffect(() => {
    const nav = navRef.current
    if (!nav || !active) return
    const tab = nav.querySelector<HTMLElement>(`[data-tab="${active}"]`)
    if (!tab) return
    const left = tab.offsetLeft - nav.clientWidth / 2 + tab.clientWidth / 2
    nav.scrollTo({ left, behavior: 'smooth' })
  }, [active, lang])

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus({ preventScroll: true })
  }, [searchOpen])

  return (
    <div className="sticky top-[env(safe-area-inset-top,0px)] z-30 border-b border-line bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex h-[var(--bar-h)] max-w-xl items-center">
        {searchOpen ? (
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              inputRef.current?.blur()
            }}
            className="flex h-full flex-1 items-center gap-2 pr-2 pl-4"
          >
            <Search className="size-[18px] shrink-0 text-muted" aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') onSearchOpen(false)
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.search}
              enterKeyHint="search"
              autoComplete="off"
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted/80 [&::-webkit-search-cancel-button]:hidden"
            />
            <button
              type="button"
              onClick={() => onSearchOpen(false)}
              aria-label={t.closeSearch}
              className="grid size-10 shrink-0 place-items-center rounded-full text-ink/70 hover:bg-cream"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onSearchOpen(true)}
              aria-label={t.search}
              className="grid h-full w-14 shrink-0 place-items-center text-ink/75 hover:text-ink"
            >
              <span className="grid size-9 place-items-center rounded-full bg-cream ring-1 ring-line">
                <Search className="size-[17px]" aria-hidden="true" />
              </span>
            </button>
            <nav
              ref={navRef}
              aria-label={t.categories}
              className="no-scrollbar relative flex h-full flex-1 items-center gap-1 overflow-x-auto pr-4"
            >
              {categories.map((c) => {
                const isActive = c.id === active
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-tab={c.id}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => onSelect(c.id)}
                    className={`shrink-0 rounded-full px-3.5 py-2 text-[14px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-zellige text-paper shadow-sm'
                        : 'text-ink/70 hover:bg-cream hover:text-ink'
                    }`}
                  >
                    {c.name[lang]}
                  </button>
                )
              })}
            </nav>
          </>
        )}
      </div>
    </div>
  )
}
