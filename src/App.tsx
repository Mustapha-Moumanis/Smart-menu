import { useConfigurator } from './store/configurator'
import { PlanCustomizer } from './components/PlanCustomizer'

function Logo() {
  const brand = useConfigurator((s) => s.brandColor)
  return (
    <a href="#build-your-plan" className="flex items-center gap-2.5" aria-label="Smart Menu home">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="9" fill={brand} className="transition-[fill] duration-500" />
        <g fill="#fff">
          <rect x="7" y="7" width="7.5" height="7.5" rx="2" />
          <rect x="17.5" y="7" width="7.5" height="7.5" rx="2" />
          <rect x="7" y="17.5" width="7.5" height="7.5" rx="2" />
          <rect x="17.5" y="17.5" width="3.2" height="3.2" rx="1" />
          <rect x="21.8" y="21.8" width="3.2" height="3.2" rx="1" />
        </g>
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight text-stone-50">Smart Menu</span>
    </a>
  )
}

export default function App() {
  return (
    <div className="min-h-dvh bg-canvas font-sans text-stone-100">
      <header className="relative z-30 flex h-16 items-center justify-between border-b border-white/[0.06] bg-canvas/80 px-5 backdrop-blur sm:px-8">
        <Logo />
        <nav className="flex items-center gap-1 text-sm">
          <a href="#build-your-plan" className="hidden rounded-full px-3 py-2 text-stone-400 transition hover:text-stone-100 sm:block">
            Pricing
          </a>
          <a href="mailto:hello@smartmenu.app" className="hidden rounded-full px-3 py-2 text-stone-400 transition hover:text-stone-100 sm:block">
            Talk to sales
          </a>
          <a href="#build-your-plan" className="ml-1 rounded-full bg-white/[0.07] px-4 py-2 font-medium text-stone-100 ring-1 ring-white/10 transition hover:bg-white/[0.12]">
            Sign in
          </a>
        </nav>
      </header>
      <main>
        <PlanCustomizer />
      </main>
    </div>
  )
}
