import { create } from 'zustand'
import { MENU, type Lang } from '../data/menu'
import { initialLang, rememberLang } from '../menu/i18n'

/** What the camera looks at. */
export type FocusTarget = 'overview' | 'phone' | 'stand' | 'tea'

interface LandingState {
  lang: Lang
  /** Menu section shown on the 3D phone and in the side panel. */
  category: string
  focus: FocusTarget
  /** Bumped on every focus request so re-selecting the same view re-frames it. */
  focusNonce: number
  setLang: (lang: Lang) => void
  /** Show a section; `look` also turns the camera to the phone. */
  setCategory: (id: string, look?: boolean) => void
  setFocus: (focus: FocusTarget) => void
}

export const useLanding = create<LandingState>((set) => ({
  lang: initialLang(),
  category: MENU[0].id,
  focus: 'overview',
  focusNonce: 0,
  setLang: (lang) => {
    rememberLang(lang)
    document.documentElement.lang = lang
    set({ lang })
  },
  setCategory: (category, look = false) =>
    set((s) => (look ? { category, focus: 'phone', focusNonce: s.focusNonce + 1 } : { category })),
  setFocus: (focus) => set((s) => ({ focus, focusNonce: s.focusNonce + 1 })),
}))
