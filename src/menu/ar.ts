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
