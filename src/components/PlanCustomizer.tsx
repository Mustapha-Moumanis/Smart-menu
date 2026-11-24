import { Suspense, lazy, useEffect, useState, type CSSProperties } from 'react'
import { motion } from 'motion/react'
import { Mouse, Sparkles } from 'lucide-react'
import type { FocusTarget } from '../data/catalog'
import { useConfigurator, useEffectiveAddons } from '../store/configurator'
import { inkOn } from '../lib/color'
import { Panel } from './configurator/Panel'

const Scene = lazy(() => import('./three/Scene').then((m) => ({ default: m.Scene })))

function ViewSwitcher() {
  const focus = useConfigurator((s) => s.focus)
  const setFocus = useConfigurator((s) => s.setFocus)
  const { ordering, analytics } = useEffectiveAddons()
  const views: { id: FocusTarget; label: string; show: boolean }[] = [
    { id: 'overview', label: 'Table', show: true },
    { id: 'stand', label: 'QR stand', show: true },
    { id: 'phone', label: 'Guest menu', show: true },
    { id: 'tablet', label: 'Staff tablet', show: ordering },
    { id: 'analytics', label: 'Analytics', show: analytics },
  ]

  useEffect(() => {
    // if the viewed add-on gets switched off, fall back to the overview
    if ((focus === 'tablet' && !ordering) || (focus === 'analytics' && !analytics)) setFocus('overview')
  }, [focus, ordering, analytics, setFocus])

  return (
    <div className="pointer-events-auto max-w-full overflow-x-auto rounded-full [scrollbar-width:none]">
      <div role="tablist" aria-label="Camera view" className="flex w-max gap-1 rounded-full bg-black/45 p-1 ring-1 ring-white/10 backdrop-blur-md">
        {views
          .filter((v) => v.show)
          .map((v) => (
            <motion.button
              layout
              key={v.id}
              role="tab"
              aria-selected={focus === v.id}
              onClick={() => setFocus(v.id)}
              className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${focus === v.id ? 'text-stone-900' : 'text-stone-300 hover:text-white'}`}
            >
              {focus === v.id && (
                <motion.span layoutId="view-pill" className="absolute inset-0 -z-10 rounded-full bg-stone-100" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} />
              )}
              <span className="relative">{v.label}</span>
            </motion.button>
          ))}
      </div>
    </div>
  )
}

function Heading() {
  // On desktop the headline floats over the canvas; step aside while a close-up is shown.
  const inspecting = useConfigurator((s) => s.focus !== 'overview')
  return (
    <div
      className={`pointer-events-none relative z-10 px-5 pt-8 transition-all duration-500 sm:px-8 lg:absolute lg:top-10 lg:left-10 lg:max-w-[30rem] lg:p-0 ${inspecting ? 'lg:-translate-y-3 lg:opacity-0' : ''}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-xs font-medium text-stone-300 ring-1 ring-white/10 backdrop-blur">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-brand" />
          </span>
          Live 3D preview
        </span>
        <h1 className="mt-4 font-display text-[2.25rem] leading-[1.02] font-semibold tracking-tight text-stone-50 sm:text-5xl xl:text-[3.5rem]">
          Build the menu your guests will <em className="font-medium text-brand">love</em>.
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-stone-400 lg:max-w-[22rem]">
          Pick a plan, add your brand, and watch each choice show up on the table as you make it.
        </p>
      </motion.div>
    </div>
  )
}

function SceneFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="flex items-center gap-2 text-sm text-stone-500">
        <Sparkles className="size-4 animate-pulse text-brand" /> Setting the table…
      </div>
    </div>
  )
}

/** The landing page's one section: a plan configurator with a live 3D table. */
export function PlanCustomizer() {
  const brand = useConfigurator((s) => s.brandColor)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const vars = { '--brand': brand, '--brand-ink': inkOn(brand) } as CSSProperties

  return (
    <section
      id="build-your-plan"
      aria-label="Build your plan"
      style={vars}
      className="lg:grid lg:h-[calc(100dvh-4rem)] lg:min-h-[640px] lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_480px]"
    >
      <div className="grain relative flex flex-col overflow-hidden lg:block lg:h-full">
        <div
          aria-hidden
          className="absolute inset-0 transition-[background] duration-700"
          style={{
            background:
              'radial-gradient(55% 50% at 58% 64%, color-mix(in oklab, var(--brand) 18%, transparent), transparent 72%), radial-gradient(90% 80% at 55% 45%, #2a251f 0%, #0d0c0b 78%)',
          }}
        />
        <Heading />
        <div className="relative h-[54vh] min-h-[360px] sm:h-[66vh] lg:absolute lg:inset-0 lg:h-auto">
          {ready && (
            <Suspense fallback={<SceneFallback />}>
              <Scene />
            </Suspense>
          )}
        </div>
        <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-end justify-between gap-4 sm:right-8 sm:left-8 lg:right-10 lg:bottom-8 lg:left-10">
          <ViewSwitcher />
          <div className="hidden items-center gap-2 text-xs text-stone-500 xl:flex">
            <Mouse className="size-3.5" />
            Drag to orbit · Scroll to zoom · Click an object
          </div>
        </div>
      </div>
      <Panel />
    </section>
  )
}
