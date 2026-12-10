import { Banknote, CalendarCheck, Dog, Wifi, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { Category, Dish, GoodToKnow } from '../../data/menu'
import { modelUrl } from '../ar'
import { DishArt, useSvgId } from './art'

export const GOOD_TO_KNOW_ICONS: Record<GoodToKnow, LucideIcon> = {
  cash: Banknote,
  wifi: Wifi,
  dogs: Dog,
  reservations: CalendarCheck,
}

/** Instagram camera outline (lucide no longer ships brand icons). */
export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

function starPath(cx: number, cy: number, r: number): string {
  const inner = r * 0.765
  let d = ''
  for (let i = 0; i < 16; i++) {
    const rad = i % 2 === 0 ? r : inner
    const a = (i * Math.PI) / 8 - Math.PI / 2
    d += `${i === 0 ? 'M' : 'L'}${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`
  }
  return `${d}Z`
}

const MARK_OUTER = starPath(20, 20, 17)
const MARK_INNER = starPath(20, 20, 11.5)

/** The restaurant's mark: an eight-point zellige star. */
export function StarMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={MARK_OUTER} />
      <path d={MARK_INNER} opacity="0.7" />
      <circle cx="20" cy="20" r="3.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

const SMALL_STAR = starPath(6, 6, 5.5)

export function StarDot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" className={className}>
      <path d={SMALL_STAR} fill="currentColor" />
    </svg>
  )
}

/** Row of brass diamonds on deep green, like the border band of the table. */
export function DiamondBand({ className }: { className?: string }) {
  const id = useSvgId('band')
  return (
    <svg width="100%" height="12" aria-hidden="true" className={className}>
      <defs>
        <pattern id={id} width="14" height="12" patternUnits="userSpaceOnUse">
          <rect width="14" height="12" fill="#123b2b" />
          <polygon points="7,1.5 12,6 7,10.5 2,6" fill="#b08a3e" />
          <polygon points="7,4.4 8.8,6 7,7.6 5.2,6" fill="#123b2b" />
        </pattern>
      </defs>
      <rect width="100%" height="12" fill={`url(#${id})`} />
    </svg>
  )
}

function photoUrl(file: string) {
  return `${import.meta.env.BASE_URL}menu-photos/${encodeURIComponent(file)}`
}

interface DishImageProps {
  dish: Dish
  category: Category
  aspect?: number
  tile?: number
  medallion?: number
  className?: string
}

/**
 * The dish photo, else a picture of its 3D model, else the zellige placeholder
 * (also used when the picture fails to load).
 */
export function DishImage({ dish, category, aspect = 1, tile, medallion, className }: DishImageProps) {
  const [failed, setFailed] = useState(false)
  const src = dish.photo ? photoUrl(dish.photo) : dish.model?.poster ? modelUrl(dish.model.poster) : null
  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`size-full object-cover ${className ?? ''}`}
      />
    )
  }
  return (
    <DishArt
      art={dish.art ?? category.art}
      palette={category.palette}
      aspect={aspect}
      tile={tile}
      medallion={medallion}
      className={`block size-full ${className ?? ''}`}
    />
  )
}
