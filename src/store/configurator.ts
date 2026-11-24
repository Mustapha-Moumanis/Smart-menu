import { useMemo } from 'react'
import { create } from 'zustand'
import { effectiveAddons, type AddonId, type Billing, type FocusTarget, type MenuTheme, type PlanId, type StandMaterial } from '../data/catalog'

export interface ConfiguratorState {
  plan: PlanId
  billing: Billing
  restaurantName: string
  brandColor: string
  theme: MenuTheme
  material: StandMaterial
  tables: number
  addons: Record<AddonId, boolean>
  focus: FocusTarget
  /** Bumped on every focus request so re-selecting the same view re-frames it. */
  focusNonce: number

  setPlan: (plan: PlanId) => void
  setBilling: (billing: Billing) => void
  setRestaurantName: (name: string) => void
  setBrandColor: (color: string) => void
  setTheme: (theme: MenuTheme) => void
  setMaterial: (material: StandMaterial) => void
  setTables: (tables: number) => void
  toggleAddon: (id: AddonId) => void
  setFocus: (focus: FocusTarget) => void
}

export const useConfigurator = create<ConfiguratorState>((set) => ({
  plan: 'pro',
  billing: 'yearly',
  restaurantName: 'Olive & Ember',
  brandColor: '#e8613c',
  theme: 'light',
  material: 'acrylic',
  tables: 18,
  addons: { ordering: false, payments: false, languages: false, waiter: false, analytics: false },
  focus: 'overview',
  focusNonce: 0,

  setPlan: (plan) => set({ plan }),
  setBilling: (billing) => set({ billing }),
  setRestaurantName: (restaurantName) => set({ restaurantName }),
  setBrandColor: (brandColor) => set({ brandColor }),
  setTheme: (theme) => set({ theme }),
  setMaterial: (material) => set({ material }),
  setTables: (tables) => set({ tables }),
  toggleAddon: (id) => set((s) => ({ addons: { ...s.addons, [id]: !s.addons[id] } })),
  setFocus: (focus) => set((s) => ({ focus, focusNonce: s.focusNonce + 1 })),
}))

/** Add-ons that are active right now: bought separately or included in the plan. */
export function useEffectiveAddons() {
  const plan = useConfigurator((s) => s.plan)
  const addons = useConfigurator((s) => s.addons)
  return useMemo(() => effectiveAddons(plan, addons), [plan, addons])
}
