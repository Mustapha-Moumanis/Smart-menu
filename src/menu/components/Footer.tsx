import { Clock, Info, MapPin, Phone, Star } from 'lucide-react'
import type { Lang } from '../../data/menu'
import { RESTAURANT } from '../../data/menu'
import { GOOD_TO_KNOW_LABELS, ui } from '../i18n'
import { DiamondBand, GOOD_TO_KNOW_ICONS, InstagramIcon, StarMark } from './decor'

export function Footer({ lang }: { lang: Lang }) {
  const t = ui(lang)
  const r = RESTAURANT
  return (
    <footer className="mt-14 bg-zellige-deep text-paper">
      <DiamondBand className="block" />
      <div className="mx-auto max-w-xl px-5 pt-9 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3">
          <StarMark size={34} className="text-brass-soft" />
          <div>
            <p className="font-display text-[1.45rem] leading-none font-medium">{r.name}</p>
            <p className="mt-1.5 text-[11.5px] font-semibold tracking-[0.22em] text-brass-soft uppercase">
              {r.tagline[lang]}
            </p>
          </div>
        </div>

        <dl className="mt-7 space-y-4 text-[14px]">
          <div className="flex gap-3">
            <dt>
              <MapPin className="mt-0.5 size-4 text-brass-soft" aria-hidden="true" />
              <span className="sr-only">{t.location}</span>
            </dt>
            <dd className="text-paper/85">
              {r.address && <span className="block">{r.address}</span>}
              {r.location[lang]}
            </dd>
          </div>
          {r.hours && (
            <div className="flex gap-3">
              <dt>
                <Clock className="mt-0.5 size-4 text-brass-soft" aria-hidden="true" />
                <span className="sr-only">{t.hours}</span>
              </dt>
              <dd className="text-paper/85">{r.hours[lang]}</dd>
            </div>
          )}
          {r.phone && (
            <div className="flex gap-3">
              <dt>
                <Phone className="mt-0.5 size-4 text-brass-soft" aria-hidden="true" />
                <span className="sr-only">{t.call}</span>
              </dt>
              <dd>
                <a
                  href={`tel:${r.phone.replace(/[^\d+]/g, '')}`}
                  className="text-paper underline decoration-paper/30 underline-offset-4"
                >
                  {r.phone}
                </a>
              </dd>
            </div>
          )}
        </dl>

        {r.goodToKnow.length > 0 && (
          <div className="mt-7">
            <h2 className="text-[12px] font-semibold tracking-[0.16em] text-paper/55 uppercase">{t.goodToKnow}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {r.goodToKnow.map((k) => {
                const Icon = GOOD_TO_KNOW_ICONS[k]
                return (
                  <li
                    key={k}
                    className="flex items-center gap-2 rounded-xl bg-paper/[0.07] px-3 py-2.5 text-[13px] text-paper/90 ring-1 ring-paper/10"
                  >
                    <Icon className="size-4 shrink-0 text-brass-soft" aria-hidden="true" />
                    {GOOD_TO_KNOW_LABELS[k][lang]}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {(r.instagram || r.tripadvisor) && (
          <div className="mt-7 space-y-2">
            {r.tripadvisor && (
              <a
                href={r.tripadvisor}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3.5 text-[14px] font-semibold text-zellige-deep"
              >
                <Star className="size-[18px] shrink-0 fill-brass text-brass" aria-hidden="true" />
                {t.review}
              </a>
            )}
            {r.instagram && (
              <a
                href={r.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl px-4 py-3.5 text-[14px] font-semibold text-paper ring-1 ring-paper/20"
              >
                <InstagramIcon className="size-[18px] shrink-0 text-brass-soft" />
                {t.instagram}
              </a>
            )}
          </div>
        )}

        <div className="mt-7 space-y-2 border-t border-paper/15 pt-5 text-[13px] leading-snug text-paper/65">
          <p>{r.priceNote[lang]}</p>
          <p className="flex gap-2">
            <Info className="mt-px size-4 shrink-0" aria-hidden="true" />
            {t.allergyNote}
          </p>
        </div>
        <p className="mt-8 text-center text-[11.5px] tracking-wide text-paper/40">{t.madeWith}</p>
      </div>
    </footer>
  )
}
