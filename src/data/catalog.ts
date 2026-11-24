// Everything the configurator sells lives here: plans, add-ons, stand
// materials and the pricing rules. The UI and the 3D scene both read from it.

export type PlanId = 'starter' | 'pro' | 'business'
export type Billing = 'monthly' | 'yearly'
export type StandMaterial = 'acrylic' | 'bamboo' | 'metal'
export type MenuTheme = 'light' | 'dark' | 'kraft'
export type AddonId = 'ordering' | 'payments' | 'languages' | 'waiter' | 'analytics'
export type FocusTarget = 'overview' | 'stand' | 'phone' | 'tablet' | 'analytics'

export interface Plan {
  id: PlanId
  name: string
  tagline: string
  monthly: number
  /** Tables covered by the subscription; extra tables are billed per table. */
  tables: number
  included: AddonId[]
  highlights: string[]
  popular?: boolean
}

export interface Addon {
  id: AddonId
  name: string
  description: string
  monthly: number
}

export interface Material {
  id: StandMaterial
  name: string
  note: string
  /** One-time price per table stand. */
  price: number
  swatch: string
}

export const CURRENCY = '$'
export const YEARLY_DISCOUNT = 0.2
export const EXTRA_TABLE_MONTHLY = 1
export const MAX_TABLES = 80
export const TRIAL_DAYS = 14

export const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'A beautiful QR menu for cafés and small spots',
    monthly: 19,
    tables: 12,
    included: [],
    highlights: ['QR menu with instant updates', 'Up to 12 tables', 'Custom brand & theme'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Guests order from their table, staff see it live',
    monthly: 49,
    tables: 30,
    included: ['ordering', 'languages', 'waiter'],
    highlights: ['Everything in Starter', 'Table ordering + staff tablet', 'Up to 30 tables'],
    popular: true,
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'Payments and analytics for busy, growing venues',
    monthly: 99,
    tables: 60,
    included: ['ordering', 'languages', 'waiter', 'payments', 'analytics'],
    highlights: ['Everything in Pro', 'Pay at table + analytics', 'Up to 60 tables'],
  },
]

export const ADDONS: Addon[] = [
  {
    id: 'ordering',
    name: 'Table ordering',
    description: 'Guests order from their phone; orders land on a staff tablet.',
    monthly: 15,
  },
  {
    id: 'payments',
    name: 'Pay at table',
    description: 'Card, Apple Pay and Google Pay right from the menu.',
    monthly: 19,
  },
  {
    id: 'languages',
    name: 'Multi-language menu',
    description: 'Auto-translated menu in English, French and Arabic.',
    monthly: 9,
  },
  {
    id: 'waiter',
    name: 'Call-a-waiter button',
    description: 'A smart table puck pings staff with one tap.',
    monthly: 9,
  },
  {
    id: 'analytics',
    name: 'Sales analytics',
    description: 'Live revenue, best sellers and peak hours.',
    monthly: 25,
  },
]

export const MATERIALS: Material[] = [
  { id: 'acrylic', name: 'Clear acrylic', note: 'Light, modern, wipe-clean', price: 6, swatch: 'linear-gradient(135deg,#f4f7fb,#c9d6e3 55%,#ffffff)' },
  { id: 'bamboo', name: 'Bamboo wood', note: 'Warm, natural, eco', price: 9, swatch: 'linear-gradient(135deg,#e3c08d,#c79a5b 55%,#e9cfa4)' },
  { id: 'metal', name: 'Brushed steel', note: 'Premium, heavy, lasts forever', price: 14, swatch: 'linear-gradient(135deg,#f1f1f1,#9a9ea4 50%,#dcdde0)' },
]

export const THEMES: { id: MenuTheme; name: string; bg: string; fg: string }[] = [
  { id: 'light', name: 'Light', bg: '#fbfaf7', fg: '#1b1916' },
  { id: 'dark', name: 'Dark', bg: '#151412', fg: '#f4efe6' },
  { id: 'kraft', name: 'Kraft', bg: '#e8d9bf', fg: '#2b2218' },
]

export const BRAND_COLORS = ['#e8613c', '#d9a23b', '#3f9c6d', '#2f7ed8', '#8b5cf6', '#e0457b']

export const planById = (id: PlanId) => PLANS.find((p) => p.id === id)!

export interface Quote {
  plan: Plan
  base: number
  addons: { addon: Addon; price: number }[]
  extraTables: number
  extraTablesCost: number
  monthlyBeforeDiscount: number
  /** What the customer pays per month after the billing-cycle discount. */
  monthly: number
  yearlySavings: number
  hardware: number
  hardwareUnit: number
}

export function effectiveAddons(planId: PlanId, selected: Record<AddonId, boolean>) {
  const plan = planById(planId)
  return ADDONS.reduce(
    (acc, a) => ({ ...acc, [a.id]: plan.included.includes(a.id) || selected[a.id] }),
    {} as Record<AddonId, boolean>,
  )
}

export function quote(opts: {
  plan: PlanId
  billing: Billing
  tables: number
  material: StandMaterial
  addons: Record<AddonId, boolean>
}): Quote {
  const plan = planById(opts.plan)
  const paidAddons = ADDONS.filter((a) => opts.addons[a.id] && !plan.included.includes(a.id)).map(
    (addon) => ({ addon, price: addon.monthly }),
  )
  const extraTables = Math.max(0, opts.tables - plan.tables)
  const extraTablesCost = extraTables * EXTRA_TABLE_MONTHLY
  const monthlyBeforeDiscount =
    plan.monthly + paidAddons.reduce((s, a) => s + a.price, 0) + extraTablesCost
  const factor = opts.billing === 'yearly' ? 1 - YEARLY_DISCOUNT : 1
  const monthly = Math.round(monthlyBeforeDiscount * factor * 100) / 100
  const hardwareUnit = MATERIALS.find((m) => m.id === opts.material)!.price
  return {
    plan,
    base: plan.monthly,
    addons: paidAddons,
    extraTables,
    extraTablesCost,
    monthlyBeforeDiscount,
    monthly,
    yearlySavings: Math.round((monthlyBeforeDiscount - monthly) * 12),
    hardware: hardwareUnit * opts.tables,
    hardwareUnit,
  }
}

export const money = (n: number, decimals = 0) =>
  `${CURRENCY}${n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`
