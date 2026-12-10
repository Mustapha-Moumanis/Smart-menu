import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import * as THREE from 'three'

// Canvas text needs the web fonts loaded first, otherwise the first draw uses
// a fallback font and never gets redrawn. One shared promise for the app.
const FONT_FACES = [
  '500 40px "Fraunces Variable"',
  '600 40px "Fraunces Variable"',
  'italic 400 40px "Fraunces Variable"',
  '400 40px "Inter Variable"',
  '500 40px "Inter Variable"',
  '600 40px "Inter Variable"',
  '700 40px "Inter Variable"',
]
let fontsReadyPromise: Promise<void> | null = null
let fontsLoaded = false

function loadFonts() {
  if (!fontsReadyPromise) {
    fontsReadyPromise = Promise.all(FONT_FACES.map((f) => document.fonts.load(f)))
      .then(() => undefined)
      .catch(() => undefined)
      .finally(() => {
        fontsLoaded = true
      })
  }
  return fontsReadyPromise
}

export function useFontsReady() {
  const [ready, setReady] = useState(fontsLoaded)
  useEffect(() => {
    if (ready) return
    let alive = true
    loadFonts().then(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [ready])
  return ready
}

export type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

/**
 * A THREE.CanvasTexture that is redrawn whenever `deps` change.
 * The draw callback receives a cleared 2D context of size w×h.
 */
export function useCanvasTexture(w: number, h: number, draw: Draw, deps: unknown[]) {
  const fontsReady = useFontsReady()
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    texture.generateMipmaps = true
    texture.minFilter = THREE.LinearMipmapLinearFilter
    return { canvas, texture }
  }, [w, h])

  useLayoutEffect(() => {
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    draw(ctx, w, h)
    ctx.restore()
    texture.needsUpdate = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas, texture, fontsReady, ...deps])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

/** A texture drawn once and cached for the lifetime of the page. */
const staticCache = new Map<string, THREE.Texture>()
export function staticCanvasTexture(
  key: string,
  w: number,
  h: number,
  draw: Draw,
  opts: { repeat?: [number, number]; srgb?: boolean } = {},
) {
  const cached = staticCache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!, w, h)
  const tex = new THREE.CanvasTexture(canvas)
  if (opts.srgb !== false) tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  if (opts.repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(...opts.repeat)
  }
  staticCache.set(key, tex)
  return tex
}
