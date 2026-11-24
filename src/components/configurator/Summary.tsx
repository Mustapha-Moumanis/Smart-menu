import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, ChevronDown, PartyPopper, X } from 'lucide-react'
import { MATERIALS, TRIAL_DAYS, money, quote } from '../../data/catalog'
import { useConfigurator, useEffectiveAddons } from '../../store/configurator'
import { AnimatedNumber } from '../ui/AnimatedNumber'

function useQuote() {
  const plan = useConfigurator((s) => s.plan)
  const billing = useConfigurator((s) => s.billing)
  const tables = useConfigurator((s) => s.tables)
  const material = useConfigurator((s) => s.material)
  const addons = useEffectiveAddons()
  return useMemo(() => quote({ plan, billing, tables, material, addons }), [plan, billing, tables, material, addons])
}

const fmt2 = (n: number) => money(n, 2)
const fmt0 = (n: number) => money(Math.round(n))

export function Summary() {
  const q = useQuote()
  const billing = useConfigurator((s) => s.billing)
  const tables = useConfigurator((s) => s.tables)
  const materialId = useConfigurator((s) => s.material)
  const material = MATERIALS.find((m) => m.id === materialId)!
  const [open, setOpen] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const fmtMonthly = useCallback((n: number) => (Number.isInteger(q.monthly) ? fmt0(n) : fmt2(n)), [q.monthly])

  return (
    <div className="sticky bottom-0 z-20 border-t border-white/[0.08] bg-panel/95 px-5 pt-3.5 pb-4 backdrop-blur-xl sm:px-7 sm:pt-4 sm:pb-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-xs text-stone-400">
            {q.plan.name} plan · billed {billing}
          </div>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <AnimatedNumber value={q.monthly} format={fmtMonthly} className="font-display text-[34px] leading-none font-semibold tracking-tight text-stone-50 tabular-nums" />
            <span className="text-sm text-stone-400">/ month</span>
          </div>
        </div>
        <AnimatePresence>
          {billing === 'yearly' && q.yearlySavings > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="mb-1 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300"
            >
              You save {money(q.yearlySavings)}/yr
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="mt-2 flex w-full items-center justify-between text-xs text-stone-400 transition hover:text-stone-200"
      >
        <span>
          + <span className="tabular-nums text-stone-200">{money(q.hardware)}</span> one-time for {tables} {material.name.toLowerCase()} stand
          {tables === 1 ? '' : 's'}
        </span>
        <span className="flex items-center gap-1">
          Details
          <ChevronDown className={`size-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <dl className="mt-3 space-y-1.5 rounded-xl bg-white/[0.03] p-3 text-xs ring-1 ring-white/[0.07]">
              <Row label={`${q.plan.name} plan`} value={`${money(q.base)}/mo`} />
              {q.addons.map(({ addon, price }) => (
                <Row key={addon.id} label={addon.name} value={`+${money(price)}/mo`} />
              ))}
              {q.extraTables > 0 && <Row label={`${q.extraTables} extra tables`} value={`+${money(q.extraTablesCost)}/mo`} />}
              {billing === 'yearly' && (
                <Row label="Yearly discount" value={`−${fmt2(q.monthlyBeforeDiscount - q.monthly)}/mo`} accent />
              )}
              <div className="my-1.5 border-t border-white/[0.07]" />
              <Row label={`${tables} × ${material.name} stand`} value={`${money(q.hardwareUnit)} each`} />
              <Row label="Shipping" value="Free" accent />
            </dl>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setCheckout(true)}
        className="group mt-3 flex h-11 w-full sm:mt-4 sm:h-12 items-center justify-center gap-2 rounded-full bg-brand font-semibold text-brand-ink shadow-[0_10px_30px_-10px_var(--brand)] transition-[background-color,box-shadow]"
      >
        Start {TRIAL_DAYS}-day free trial
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </motion.button>
      <p className="mt-2 hidden text-center text-[11px] text-stone-500 sm:block">No card needed to start · Cancel anytime</p>

      <CheckoutDialog open={checkout} onClose={() => setCheckout(false)} monthly={fmtMonthly(q.monthly)} hardware={money(q.hardware)} />
    </div>
  )
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-stone-400">{label}</dt>
      <dd className={`tabular-nums ${accent ? 'text-emerald-300' : 'text-stone-200'}`}>{value}</dd>
    </div>
  )
}

function CheckoutDialog({ open, onClose, monthly, hardware }: { open: boolean; onClose: () => void; monthly: string; hardware: string }) {
  const name = useConfigurator((s) => s.restaurantName)
  const plan = useConfigurator((s) => s.plan)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open && !sent) requestAnimationFrame(() => emailRef.current?.focus({ preventScroll: true }))
  }, [open, sent])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    if (!open) setTimeout(() => setSent(false), 300)
  }, [open])

  // Portal to <body>: the sticky summary uses backdrop-filter, which would otherwise
  // become the containing block for this fixed overlay.
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-[#191714] p-7 shadow-2xl ring-1 ring-white/10"
          >
            <button aria-label="Close" onClick={onClose} className="absolute top-4 right-4 rounded-full p-1.5 text-stone-400 transition hover:bg-white/5 hover:text-stone-100">
              <X className="size-4" />
            </button>
            {sent ? (
              <div className="py-4 text-center">
                <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand text-brand-ink">
                  <PartyPopper className="size-6" />
                </div>
                <h2 id="checkout-title" className="mt-5 font-display text-2xl font-semibold text-stone-50">
                  You're in, {name || 'chef'}!
                </h2>
                <p className="mt-2 text-sm text-stone-400">
                  We sent your setup link to <span className="text-stone-200">{email}</span>. Your menu and stands will match exactly what you built here.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setSent(true)
                }}
              >
                <h2 id="checkout-title" className="font-display text-2xl font-semibold text-stone-50">
                  Start your free trial
                </h2>
                <p className="mt-1.5 text-sm text-stone-400">
                  <span className="text-stone-200 capitalize">{plan}</span> plan for {name || 'your restaurant'} — {monthly}/mo after {TRIAL_DAYS} days, plus {hardware} for stands when you go live.
                </p>
                <label className="mt-6 mb-2 block text-xs font-medium text-stone-400" htmlFor="checkout-email">
                  Work email
                </label>
                <input
                  ref={emailRef}
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@restaurant.com"
                  className="h-11 w-full rounded-xl bg-white/[0.05] px-3.5 text-sm text-stone-100 ring-1 ring-white/10 outline-none placeholder:text-stone-600 focus:ring-2 focus:ring-brand"
                />
                <button type="submit" className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand font-semibold text-brand-ink">
                  Create my menu <ArrowRight className="size-4" />
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
