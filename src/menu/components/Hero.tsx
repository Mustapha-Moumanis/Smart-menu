import { MapPin } from 'lucide-react'
import type { Lang } from '../../data/menu'
import { RESTAURANT } from '../../data/menu'
import { GOOD_TO_KNOW_LABELS, LANGS, ui } from '../i18n'
import { PALETTES, ZelligePattern, useSvgId } from './art'
import { DiamondBand, GOOD_TO_KNOW_ICONS, StarMark } from './decor'

interface Props {
  lang: Lang
  table: string | null
  onLang: (lang: Lang) => void
}

export function Hero({ lang, table, onLang }: Props) {
  const t = ui(lang)
  const pid = useSvgId('hero')
  const fid = useSvgId('fade')
  // what matters once seated; reservations are listed in the footer
  const notes = RESTAURANT.goodToKnow.filter((k) => k !== 'reservations')
  return (
    <header className="relative overflow-hidden bg-zellige-deep text-paper">
      {/* tiled background, faded behind the name */}
      <svg className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <ZelligePattern id={pid} tiles={PALETTES.night} size={44} />
          <radialGradient id={fid} cx="50%" cy="50%" r="64%">
            <stop offset="0" stopColor="#123b2b" stopOpacity="0.97" />
            <stop offset="0.6" stopColor="#123b2b" stopOpacity="0.72" />
            <stop offset="1" stopColor="#123b2b" stopOpacity="0.15" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${pid})`} />
        <rect width="100%" height="100%" fill={`url(#${fid})`} />
      </svg>

      <div className="relative mx-auto max-w-xl px-5 pt-4 pb-8">
        <div className="flex items-center justify-between">
          {table ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-paper/10 px-3 py-1.5 text-[13px] font-medium ring-1 ring-paper/15">
              <span className="size-1.5 rounded-full bg-brass-soft" />
              {t.table} {table}
            </span>
          ) : (
            <span />
          )}
          <LangSwitch lang={lang} onLang={onLang} label={t.language} />
        </div>

        <div className="mt-5 flex flex-col items-center text-center">
          <StarMark size={42} className="text-brass-soft" />
          <h1 className="font-display mt-3 text-[2.6rem] leading-none font-medium tracking-tight">
            {RESTAURANT.name}
          </h1>
          <p className="mt-2.5 text-[12px] font-semibold tracking-[0.24em] text-brass-soft uppercase">
            {RESTAURANT.tagline[lang]}
          </p>
          <p className="mt-4 max-w-[22rem] text-[14.5px] leading-relaxed text-paper/85">
            {RESTAURANT.about[lang]}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-paper/70">
            <MapPin className="size-3.5" aria-hidden="true" />
            {RESTAURANT.location[lang]}
          </p>
          {notes.length > 0 && (
            <ul className="mt-5 flex flex-wrap justify-center gap-1.5">
              {notes.map((k) => {
                const Icon = GOOD_TO_KNOW_ICONS[k]
                return (
                  <li
                    key={k}
                    className="inline-flex items-center gap-1.5 rounded-full bg-paper/10 px-2.5 py-1 text-[12.5px] font-medium text-paper/90 ring-1 ring-paper/15"
                  >
                    <Icon className="size-3.5 text-brass-soft" aria-hidden="true" />
                    {GOOD_TO_KNOW_LABELS[k][lang]}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
      <DiamondBand className="relative block" />
    </header>
  )
}

export function LangSwitch({ lang, onLang, label }: { lang: Lang; onLang: (l: Lang) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-full bg-paper/10 p-0.5 ring-1 ring-paper/15">
      {LANGS.map((l) => {
        const active = l.id === lang
        return (
          <button
            key={l.id}
            type="button"
            lang={l.id}
            aria-pressed={active}
            aria-label={l.name}
            onClick={() => onLang(l.id)}
            className={`min-w-11 rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors ${
              active ? 'bg-paper text-zellige-deep' : 'text-paper/80 hover:text-paper'
            }`}
          >
            {l.label}
          </button>
        )
      })}
    </div>
  )
}
