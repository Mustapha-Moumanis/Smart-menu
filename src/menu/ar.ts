/** The parts of Google's <model-viewer> element this page uses. */
export interface ModelViewerElement extends HTMLElement {
  loaded: boolean
  /** True when this phone and browser can open the camera view. */
  canActivateAR: boolean
  activateAR(): Promise<void>
  /** Size of the model in metres. */
  getDimensions(): { x: number; y: number; z: number }
}

let lib: Promise<unknown> | null = null

/**
 * Loads model-viewer the first time a 3D dish is opened, so the menu itself
 * stays light. This build carries its own copy of three.js.
 */
export function loadModelViewer() {
  lib ??= import('@google/model-viewer/dist/model-viewer.min.js').catch((error: unknown) => {
    lib = null // let the guest try again
    throw error
  })
  return lib
}

export const modelUrl = (file: string) => `${import.meta.env.BASE_URL}models/${file}`

/** Phones and tablets (iPadOS presents itself as a Mac with a touch screen). */
export function isHandheld() {
  const ua = navigator.userAgent
  return /Android|iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
}

/*
 * On Android the button hands the dish to Google's AR viewer. When that viewer
 * can't open, Chrome comes back to this page with model-viewer's fallback hash,
 * often as a full reload that closes the dish. The helpers below notice that,
 * stop the button from trying the same thing again, and reopen the dish.
 */
const FALLBACK_HASH = '#model-viewer-no-ar-fallback'
const FAILED_KEY = 'smart-menu:ar-viewer-failed'
const DISH_KEY = 'smart-menu:ar-dish'
const REOPEN_KEY = 'smart-menu:ar-reopen'

function tabStorage(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export const PLAY_SERVICES_FOR_AR = 'https://play.google.com/store/apps/details?id=com.google.ar.core'

export const isAndroid = () => /Android/i.test(navigator.userAgent)

/** True once Google's AR viewer has failed to open in this tab. */
export const arViewerFailed = () => tabStorage()?.getItem(FAILED_KEY) === '1'

/** True right after Chrome returned from Google's AR viewer without showing it. */
export const isArFallback = () => window.location.hash === FALLBACK_HASH

export function markArViewerFailed() {
  tabStorage()?.setItem(FAILED_KEY, '1')
}

/** Remember which dish is going into AR, so it can be reopened if the page reloads. */
export function rememberArDish(id: string) {
  tabStorage()?.setItem(DISH_KEY, id)
}

/** Forget the failure and reload, keeping the dish open (after installing AR support, say). */
export function retryAr() {
  const store = tabStorage()
  store?.removeItem(FAILED_KEY)
  const id = store?.getItem(DISH_KEY)
  if (id) store?.setItem(REOPEN_KEY, id)
  window.location.reload()
}

/**
 * Called once when the menu starts. Returns the id of the dish to reopen when
 * the page was reloaded by a failed AR launch or by retryAr(), and tidies the address.
 */
let arReturn: string | null | undefined

export function takeArReturn(): string | null {
  if (arReturn !== undefined) return arReturn
  const store = tabStorage()
  if (isArFallback()) {
    markArViewerFailed()
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
    arReturn = store?.getItem(DISH_KEY) ?? null
  } else {
    arReturn = store?.getItem(REOPEN_KEY) ?? null
    store?.removeItem(REOPEN_KEY)
  }
  return arReturn
}
