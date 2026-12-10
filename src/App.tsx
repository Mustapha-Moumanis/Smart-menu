import { useEffect } from 'react'
import { RESTAURANT } from './data/menu'
import { menuHref } from './lib/links'
import { GOOD_TO_KNOW_LABELS, ui } from './menu/i18n'
import { LangSwitch } from './menu/components/Hero'
import { InstagramIcon, StarMark } from './menu/components/decor'
import { useLanding } from './store/landing'
import { GardenSection } from './landing/GardenSection'
import { landing } from './landing/strings'

function SiteHeader() {
  const lang = useLanding((s) => s.lang)
  const setLang = useLanding((s) => s.setLang)
  const t = landing(lang)
  return (
    <header className="relative z-30 border-b border-paper/10 bg-night/90 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-3 px-5 sm:px-8">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <StarMark size={30} className="shrink-0 text-brass-soft" />
          <span className="font-display truncate text-xl font-medium tracking-tight">{RESTAURANT.name}</span>
        </a>
        <nav className="flex items-center gap-1.5">
          <a
            href={menuHref({ lang })}
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-paper/75 transition hover:text-paper sm:block"
          >
            {t.menuNav}
          </a>
          {RESTAURANT.instagram && (
            <a
              href={RESTAURANT.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.instagram}
              className="grid size-10 place-items-center rounded-full text-paper/75 transition hover:text-paper"
            >
              <InstagramIcon className="size-5" />
            </a>
          )}
          <LangSwitch lang={lang} onLang={setLang} label={t.language} />
        </nav>
      </div>
    </header>
  )
}

function SiteFooter() {
  const lang = useLanding((s) => s.lang)
  return (
    <footer className="border-t border-paper/10">
      <div className="flex flex-col gap-2 px-5 py-6 text-[13px] text-paper/60 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          {RESTAURANT.name}, {RESTAURANT.tagline[lang]}. {RESTAURANT.location[lang]}.
        </p>
        <p>{RESTAURANT.goodToKnow.map((k) => GOOD_TO_KNOW_LABELS[k][lang]).join(' · ')}</p>
        <p className="text-paper/40">{ui(lang).madeWith}</p>
      </div>
    </footer>
  )
}

export default function App() {
  const lang = useLanding((s) => s.lang)
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return (
    <div id="top" className="min-h-dvh bg-night font-sans text-paper">
      <SiteHeader />
      <main>
        <GardenSection />
      </main>
      <SiteFooter />
    </div>
  )
}
