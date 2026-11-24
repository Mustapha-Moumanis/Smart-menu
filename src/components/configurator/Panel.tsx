import { useId, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  BellRing,
  ChartNoAxesColumnIncreasing,
  Check,
  CreditCard,
  Languages,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  type LucideIcon,
} from 'lucide-react'
import {
  ADDONS,
  BRAND_COLORS,
  EXTRA_TABLE_MONTHLY,
  MATERIALS,
  MAX_TABLES,
  PLANS,
  THEMES,
  YEARLY_DISCOUNT,
  money,
  planById,
  type AddonId,
  type FocusTarget,
} from '../../data/catalog'
import { useConfigurator } from '../../store/configurator'
import { Summary } from './Summary'

const ADDON_ICONS: Record<AddonId, LucideIcon> = {
  ordering: ShoppingBag,
  payments: CreditCard,
  languages: Languages,
  waiter: BellRing,
  analytics: ChartNoAxesColumnIncreasing,
}

/** Which camera view shows an add-on best when it is switched on. */
const ADDON_FOCUS: Record<AddonId, FocusTarget> = {
  ordering: 'tablet',
  payments: 'overview',
  languages: 'phone',
  waiter: 'overview',
  analytics: 'analytics',
}

const priceLabel = (n: number) => money(n, Number.isInteger(n) ? 0 : 2)

function Step({ n, title, hint, aside, children }: { n: number; title: string; hint?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-6 place-items-center rounded-full bg-white/[0.07] text-[11px] font-semibold tabular-nums text-stone-300 ring-1 ring-white/10">
            {n}
          </span>
          <div>
            <h3 className="text-[15px] font-semibold tracking-tight text-stone-100">{title}</h3>
            {hint && <p className="text-xs text-stone-500">{hint}</p>}
          </div>
        </div>
        {aside}
      </header>
      {children}
    </section>
  )
}

function BillingToggle() {
  const billing = useConfigurator((s) => s.billing)
  const setBilling = useConfigurator((s) => s.setBilling)
  return (
    <div role="radiogroup" aria-label="Billing cycle" className="relative flex rounded-full bg-white/[0.05] p-1 text-xs ring-1 ring-white/10">
      {(['monthly', 'yearly'] as const).map((b) => (
        <button
          key={b}
          role="radio"
          aria-checked={billing === b}
          onClick={() => setBilling(b)}
          className={`relative z-10 rounded-full px-3 py-1.5 font-medium capitalize transition-colors ${billing === b ? 'text-stone-900' : 'text-stone-400 hover:text-stone-200'}`}
        >
          {billing === b && (
            <motion.span layoutId="billing-pill" className="absolute inset-0 -z-10 rounded-full bg-stone-100" transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }} />
          )}
          {b}
          {b === 'yearly' && (
            <span className={`ml-1.5 rounded-full px-1.5 py-px text-[10px] font-semibold ${billing === b ? 'bg-emerald-600 text-white' : 'bg-emerald-400/15 text-emerald-300'}`}>
              −{YEARLY_DISCOUNT * 100}%
            </span>
          )}
        </button>
      ))}
    </div>
  )
}

function PlanPicker() {
  const plan = useConfigurator((s) => s.plan)
  const billing = useConfigurator((s) => s.billing)
  const setPlan = useConfigurator((s) => s.setPlan)
  const setFocus = useConfigurator((s) => s.setFocus)
  const factor = billing === 'yearly' ? 1 - YEARLY_DISCOUNT : 1

  return (
    <div role="radiogroup" aria-label="Plan" className="space-y-2.5">
      {PLANS.map((p) => {
        const selected = plan === p.id
        return (
          <button
            key={p.id}
            role="radio"
            aria-checked={selected}
            onClick={() => {
              setPlan(p.id)
              setFocus('overview')
            }}
            className={`group relative w-full rounded-2xl p-4 text-left transition-all duration-300 ${
              selected
                ? 'bg-brand/[0.08] ring-2 ring-brand'
                : 'bg-white/[0.025] ring-1 ring-white/10 hover:bg-white/[0.045] hover:ring-white/20'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-3">
                <span
                  className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full ring-2 transition-colors ${selected ? 'bg-brand ring-brand' : 'ring-white/25'}`}
                >
                  {selected && <span className="size-1.5 rounded-full bg-brand-ink" />}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-stone-100">{p.name}</span>
                    {p.popular && (
                      <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold tracking-wide text-brand-ink uppercase">
                        Most popular
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] leading-snug text-stone-400">{p.tagline}</p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-lg font-semibold tabular-nums text-stone-100">{priceLabel(Math.round(p.monthly * factor * 100) / 100)}</div>
                <div className="text-[11px] text-stone-500">per month</div>
              </div>
            </div>
            <AnimatePresence initial={false}>
              {selected && (
                <motion.span
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="block overflow-hidden pl-[30px]"
                >
                  <span className="grid gap-1.5 pt-3">
                    {p.highlights.map((h) => (
                      <span key={h} className="flex items-center gap-2 text-[13px] text-stone-300">
                        <Check className="size-3.5 text-brand" strokeWidth={3} />
                        {h}
                      </span>
                    ))}
                  </span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        )
      })}
    </div>
  )
}

function Branding() {
  const name = useConfigurator((s) => s.restaurantName)
  const brand = useConfigurator((s) => s.brandColor)
  const theme = useConfigurator((s) => s.theme)
  const setName = useConfigurator((s) => s.setRestaurantName)
  const setBrand = useConfigurator((s) => s.setBrandColor)
  const setTheme = useConfigurator((s) => s.setTheme)
  const setFocus = useConfigurator((s) => s.setFocus)
  const nameId = useId()
  const custom = !BRAND_COLORS.includes(brand)

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor={nameId} className="mb-2 block text-xs font-medium text-stone-400">
          Restaurant name
        </label>
        <div className="relative">
          <Store className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone-500" />
          <input
            id={nameId}
            value={name}
            maxLength={28}
            onChange={(e) => setName(e.target.value)}
            onFocus={() => setFocus('phone')}
            placeholder="Your restaurant"
            className="h-11 w-full rounded-xl bg-white/[0.04] pr-3 pl-10 text-sm text-stone-100 ring-1 ring-white/10 transition outline-none placeholder:text-stone-600 hover:ring-white/20 focus:bg-white/[0.06] focus:ring-2 focus:ring-brand"
          />
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-stone-400">Brand colour</div>
        <div className="flex flex-wrap items-center gap-2.5">
          {BRAND_COLORS.map((c) => (
            <button
              key={c}
              aria-label={`Brand colour ${c}`}
              aria-pressed={brand === c}
              onClick={() => setBrand(c)}
              className={`size-8 rounded-full transition-transform hover:scale-110 ${brand === c ? 'ring-2 ring-white ring-offset-2 ring-offset-panel' : ''}`}
              style={{ background: c }}
            />
          ))}
          <label
            className={`relative size-8 cursor-pointer overflow-hidden rounded-full transition-transform hover:scale-110 ${custom ? 'ring-2 ring-white ring-offset-2 ring-offset-panel' : ''}`}
            style={{ background: custom ? brand : 'conic-gradient(from 90deg, #f43f5e, #f59e0b, #84cc16, #06b6d4, #6366f1, #d946ef, #f43f5e)' }}
            title="Pick any colour"
          >
            <span className="sr-only">Custom brand colour</span>
            <input type="color" value={brand} onChange={(e) => setBrand(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-medium text-stone-400">Menu theme</div>
        <div role="radiogroup" aria-label="Menu theme" className="grid grid-cols-3 gap-2">
          {THEMES.map((t) => {
            const selected = theme === t.id
            return (
              <button
                key={t.id}
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setTheme(t.id)
                  setFocus('phone')
                }}
                className={`rounded-xl p-2 text-left transition ${selected ? 'bg-white/[0.06] ring-2 ring-brand' : 'bg-white/[0.025] ring-1 ring-white/10 hover:ring-white/20'}`}
              >
                <div className="flex h-12 flex-col gap-1 rounded-lg p-2" style={{ background: t.bg }}>
                  <div className="h-1.5 w-2/3 rounded-full" style={{ background: t.fg, opacity: 0.85 }} />
                  <div className="h-1 w-1/2 rounded-full" style={{ background: t.fg, opacity: 0.35 }} />
                  <div className="mt-auto h-2 w-1/3 rounded-full bg-brand" />
                </div>
                <div className="mt-1.5 px-0.5 text-xs font-medium text-stone-300">{t.name}</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Stands() {
  const material = useConfigurator((s) => s.material)
  const tables = useConfigurator((s) => s.tables)
  const plan = planById(useConfigurator((s) => s.plan))
  const setMaterial = useConfigurator((s) => s.setMaterial)
  const setTables = useConfigurator((s) => s.setTables)
  const setFocus = useConfigurator((s) => s.setFocus)
  const sliderId = useId()
  const extra = Math.max(0, tables - plan.tables)
  const clamp = (n: number) => Math.min(MAX_TABLES, Math.max(1, n))

  return (
    <div className="space-y-5">
      <div role="radiogroup" aria-label="Stand material" className="grid grid-cols-3 gap-2">
        {MATERIALS.map((m) => {
          const selected = material === m.id
          return (
            <button
              key={m.id}
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setMaterial(m.id)
                setFocus('stand')
              }}
              className={`rounded-xl p-3 text-left transition ${selected ? 'bg-white/[0.06] ring-2 ring-brand' : 'bg-white/[0.025] ring-1 ring-white/10 hover:ring-white/20'}`}
            >
              <span className="block size-8 rounded-full shadow-inner ring-1 ring-black/20" style={{ background: m.swatch }} />
              <div className="mt-2 text-[13px] leading-tight font-medium text-stone-100">{m.name}</div>
              <div className="mt-0.5 text-[11px] text-stone-500">{money(m.price)} / stand</div>
            </button>
          )
        })}
      </div>

      <div className="rounded-2xl bg-white/[0.025] p-4 ring-1 ring-white/10">
        <div className="flex items-center justify-between">
          <label htmlFor={sliderId} className="text-sm font-medium text-stone-200">
            Tables
          </label>
          <div className="flex items-center gap-1">
            <button
              aria-label="Fewer tables"
              onClick={() => setTables(clamp(tables - 1))}
              className="grid size-7 place-items-center rounded-full text-stone-400 ring-1 ring-white/10 transition hover:bg-white/5 hover:text-stone-100"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-10 text-center text-lg font-semibold tabular-nums text-stone-100">{tables}</span>
            <button
              aria-label="More tables"
              onClick={() => setTables(clamp(tables + 1))}
              className="grid size-7 place-items-center rounded-full text-stone-400 ring-1 ring-white/10 transition hover:bg-white/5 hover:text-stone-100"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        </div>
        <input
          id={sliderId}
          type="range"
          min={1}
          max={MAX_TABLES}
          value={tables}
          onChange={(e) => setTables(Number(e.target.value))}
          onPointerDown={() => setFocus('stand')}
          className="range mt-4"
          style={{ ['--fill' as string]: `${((tables - 1) / (MAX_TABLES - 1)) * 100}%` }}
        />
        <p className="mt-3 text-xs leading-relaxed text-stone-500">
          {extra > 0 ? (
            <>
              <span className="text-amber-300">{plan.name} covers {plan.tables} tables.</span> The extra {extra} are{' '}
              {money(EXTRA_TABLE_MONTHLY)}/mo each{plan.id !== 'business' && ', or move up a plan'}.
            </>
          ) : (
            <>One QR stand per table, shipped free. {plan.name} covers up to {plan.tables} tables.</>
          )}
        </p>
      </div>
    </div>
  )
}

function Addons() {
  const plan = planById(useConfigurator((s) => s.plan))
  const selected = useConfigurator((s) => s.addons)
  const toggle = useConfigurator((s) => s.toggleAddon)
  const setFocus = useConfigurator((s) => s.setFocus)

  return (
    <ul className="space-y-2">
      {ADDONS.map((a) => {
        const Icon = ADDON_ICONS[a.id]
        const included = plan.included.includes(a.id)
        const on = included || selected[a.id]
        return (
          <li key={a.id}>
            <button
              role="switch"
              aria-checked={on}
              aria-disabled={included}
              onClick={() => {
                if (included) {
                  setFocus(ADDON_FOCUS[a.id])
                  return
                }
                toggle(a.id)
                setFocus(!selected[a.id] ? ADDON_FOCUS[a.id] : 'overview')
              }}
              className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${on ? 'bg-white/[0.05] ring-1 ring-white/15' : 'bg-white/[0.02] ring-1 ring-white/[0.07] hover:ring-white/15'}`}
            >
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl transition-colors ${on ? 'bg-brand text-brand-ink' : 'bg-white/[0.06] text-stone-400'}`}
              >
                <Icon className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-stone-100">{a.name}</span>
                <span className="block text-xs leading-snug text-stone-500">{a.description}</span>
              </span>
              {included ? (
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-1 text-[11px] font-medium text-emerald-300">
                  <Check className="size-3" strokeWidth={3} /> Included
                </span>
              ) : (
                <span className="flex shrink-0 flex-col items-end gap-1.5">
                  <span
                    className={`relative h-6 w-10 rounded-full transition-colors ${on ? 'bg-brand' : 'bg-white/15'}`}
                    aria-hidden
                  >
                    <motion.span
                      className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow"
                      animate={{ x: on ? 16 : 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                    />
                  </span>
                  <span className="text-[11px] tabular-nums text-stone-500">+{money(a.monthly)}/mo</span>
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function Panel() {
  return (
    <aside className="relative flex flex-col border-white/[0.06] bg-panel lg:h-full lg:min-h-0 lg:border-l">
      <div className="thin-scroll flex-1 space-y-9 px-5 py-7 sm:px-7 lg:min-h-0 lg:overflow-y-auto">
        <Step n={1} title="Choose your plan" aside={<BillingToggle />}>
          <PlanPicker />
        </Step>
        <Step n={2} title="Make it yours" hint="Your name, colours and menu style">
          <Branding />
        </Step>
        <Step n={3} title="Table stands" hint="Pick a finish for your QR stands">
          <Stands />
        </Step>
        <Step n={4} title="Add-ons" hint="Switch one on to see it appear on the table">
          <Addons />
        </Step>
      </div>
      <Summary />
    </aside>
  )
}
