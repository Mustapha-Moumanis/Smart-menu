import { Box, LoaderCircle, Rotate3d, Ruler, ScanLine, Smartphone, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Category, Dish, DishModel, Lang } from '../../data/menu'
import {
  PLAY_SERVICES_FOR_AR,
  arViewerFailed,
  isAndroid,
  isArFallback,
  isHandheld,
  loadModelViewer,
  markArViewerFailed,
  modelUrl,
  rememberArDish,
  retryAr,
  type ModelViewerElement,
} from '../ar'
import { ui } from '../i18n'
import { DishImage } from './decor'

/**
 * Loads model-viewer and follows one dish model: loading, whether this phone
 * can open the camera view, and the model's real width.
 */
/** Coming back from Google's AR viewer sooner than this means it didn't open. */
const BOUNCE_MS = 3000

export function useDishModel(model: DishModel | undefined, dishId: string) {
  const [lib, setLib] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [el, setEl] = useState<ModelViewerElement | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [canAR, setCanAR] = useState(false)
  const [arFailed, setArFailed] = useState(arViewerFailed)
  const [widthCm, setWidthCm] = useState<number | null>(null)
  const stopWatch = useRef<(() => void) | null>(null)

  useEffect(() => () => stopWatch.current?.(), [])

  /*
   * Google's AR viewer is a separate app. When it can't run on the phone (AR
   * missing, or a broken Google app) it closes again at once and the guest is
   * back here after a blink. A real look at the dish takes far longer, so a
   * quick return counts as a failure.
   */
  const watchForBounce = () => {
    stopWatch.current?.()
    let hiddenAt = 0
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now()
        return
      }
      if (hiddenAt && Date.now() - hiddenAt < BOUNCE_MS) {
        markArViewerFailed()
        setArFailed(true)
      }
      stop()
    }
    const giveUp = window.setTimeout(() => hiddenAt || stop(), 5000)
    const stop = () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearTimeout(giveUp)
      stopWatch.current = null
    }
    document.addEventListener('visibilitychange', onVisibility)
    stopWatch.current = stop
  }

  useEffect(() => {
    if (!model) return
    let live = true
    setLib('loading')
    loadModelViewer().then(
      () => live && setLib('ready'),
      () => live && setLib('error'),
    )
    return () => {
      live = false
    }
  }, [model, attempt])

  useEffect(() => {
    if (!el) return
    const check = () => setCanAR(el.canActivateAR)
    // model-viewer announces a failure before it settles on its next AR mode
    const checkSoon = () => window.setTimeout(check, 100)
    const onLoad = () => {
      setLoaded(true)
      check()
      const size = el.getDimensions()
      setWidthCm(Math.round(Math.max(size.x, size.z) * 100))
    }
    const onError = () => setLib('error')
    const onStatus = (e: Event) => {
      if ((e as CustomEvent<{ status: string }>).detail.status === 'failed') {
        setArFailed(true)
        checkSoon() // model-viewer may fall back to another AR mode
      }
    }
    // Google's AR viewer couldn't open and Chrome came back without reloading.
    const onHash = () => {
      if (!isArFallback()) return
      markArViewerFailed()
      setArFailed(true)
      checkSoon()
    }
    el.addEventListener('load', onLoad)
    el.addEventListener('error', onError)
    el.addEventListener('ar-status', onStatus)
    window.addEventListener('hashchange', onHash)
    if (el.loaded) onLoad()
    // AR support is worked out asynchronously; look again once it has settled.
    const late = [500, 1500, 4000].map((ms) => window.setTimeout(check, ms))
    return () => {
      el.removeEventListener('load', onLoad)
      el.removeEventListener('error', onError)
      el.removeEventListener('ar-status', onStatus)
      window.removeEventListener('hashchange', onHash)
      late.forEach((id) => window.clearTimeout(id))
    }
  }, [el])

  return {
    model,
    lib,
    /*
     * Chrome on Android opens the camera view right in the page (WebXR), with no
     * hand-off to another app. Google's AR viewer is the backup for phones
     * without it, and is left out once it has failed in this tab.
     */
    arModes: arFailed && arViewerFailed() ? 'webxr quick-look' : 'webxr scene-viewer quick-look',
    attempt,
    loaded,
    canAR,
    arFailed,
    widthCm,
    setEl: (node: HTMLElement | null) => setEl(node as ModelViewerElement | null),
    activate: () => {
      rememberArDish(dishId)
      if (isAndroid()) watchForBounce()
      el?.activateAR().catch(() => setArFailed(true))
    },
    retry: () => {
      setLoaded(false)
      setAttempt((n) => n + 1)
    },
  }
}

export type DishModelState = ReturnType<typeof useDishModel>

const STAGE_BG = 'radial-gradient(120% 90% at 50% 38%, #fffdf8 0%, #f4ecdc 62%, #e9dcc2 100%)'

/** The interactive 3D dish that replaces the picture at the top of the dish sheet. */
export function DishModelView({
  state,
  dish,
  category,
  lang,
}: {
  state: DishModelState
  dish: Dish
  category: Category
  lang: Lang
}) {
  const t = ui(lang)
  const { model, lib, loaded } = state
  if (!model) return null
  return (
    <div className="relative size-full" style={{ background: STAGE_BG }}>
      {lib === 'ready' ? (
        <model-viewer
          key={state.attempt}
          ref={state.setEl}
          src={modelUrl(model.glb)}
          ios-src={model.usdz ? modelUrl(model.usdz) : undefined}
          poster={model.poster ? modelUrl(model.poster) : undefined}
          alt={t.model3dAlt(dish.name[lang])}
          ar
          ar-modes={state.arModes}
          ar-scale="fixed"
          ar-placement="floor"
          camera-controls
          disable-pan
          touch-action="pan-y"
          interaction-prompt="none"
          auto-rotate
          auto-rotate-delay="0"
          rotation-per-second="14deg"
          camera-orbit="-20deg 60deg 105%"
          min-camera-orbit="auto 20deg auto"
          max-camera-orbit="auto 82deg auto"
          environment-image="neutral"
          tone-mapping="neutral"
          shadow-intensity="1"
          shadow-softness="0.9"
          className="block size-full"
          style={{ '--poster-color': 'transparent', outline: 'none' } as CSSProperties}
        >
          {/* our own button below starts AR; hide model-viewer's built-in ones */}
          <span slot="ar-button" hidden />
          <span slot="progress-bar" />
        </model-viewer>
      ) : model.poster ? (
        <img src={modelUrl(model.poster)} alt="" className="size-full object-cover" />
      ) : (
        <DishImage dish={dish} category={category} aspect={4 / 3} />
      )}

      <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-2.5 py-1 text-[12px] font-semibold text-ink/80 shadow-sm ring-1 ring-black/5">
        {loaded ? (
          <>
            <Rotate3d className="size-3.5 text-zellige" aria-hidden="true" />
            {t.dragToTurn}
          </>
        ) : lib === 'error' ? (
          <>
            <TriangleAlert className="size-3.5 text-terracotta" aria-hidden="true" />
            3D
          </>
        ) : (
          <>
            <LoaderCircle className="size-3.5 animate-spin text-zellige" aria-hidden="true" />
            3D
          </>
        )}
      </span>
    </div>
  )
}

function Note({ icon: Icon, children }: { icon: typeof Box; children: ReactNode }) {
  return (
    <p className="flex gap-2.5 rounded-xl bg-cream/80 p-3 text-[13.5px] leading-snug text-ink/80 ring-1 ring-line">
      <Icon className="mt-px size-4 shrink-0 text-zellige" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

/** "View on my table" button, or why it isn't available here. */
export function ViewOnTable({ state, lang }: { state: DishModelState; lang: Lang }) {
  const t = ui(lang)
  const handheld = useMemo(isHandheld, [])
  const android = useMemo(isAndroid, [])
  const { lib, loaded, canAR, arFailed, widthCm } = state
  const ready = loaded && canAR

  return (
    <div className="mt-4 space-y-2.5">
      {lib === 'error' ? (
        <Note icon={TriangleAlert}>
          {t.load3dFailed}{' '}
          <button type="button" onClick={state.retry} className="font-semibold text-zellige underline underline-offset-2">
            {t.retry}
          </button>
        </Note>
      ) : !loaded || ready ? (
        <button
          type="button"
          onClick={state.activate}
          disabled={!ready}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-zellige-deep px-5 py-3.5 text-[16px] font-semibold text-paper shadow-[0_6px_18px_-8px_rgb(18_59_43/0.7)] transition outline-none focus-visible:ring-4 focus-visible:ring-zellige/30 active:scale-[0.99] disabled:opacity-75"
        >
          {ready ? (
            <ScanLine className="size-5" aria-hidden="true" />
          ) : (
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          )}
          {ready ? t.viewOnTable : t.preparing3d}
        </button>
      ) : arFailed && android ? (
        <Note icon={TriangleAlert}>
          {t.arFailedAndroid}
          <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-semibold text-zellige">
            <a href={PLAY_SERVICES_FOR_AR} target="_blank" rel="noopener" className="underline underline-offset-2">
              {t.getArServices}
            </a>
            <button type="button" onClick={retryAr} className="underline underline-offset-2">
              {t.retry}
            </button>
          </span>
        </Note>
      ) : (
        <Note icon={handheld ? Rotate3d : Smartphone}>
          {arFailed ? t.arFailed : handheld ? t.noAr : t.arDesktop}
        </Note>
      )}
      {widthCm !== null && (
        <p className="flex gap-2 text-[13px] leading-snug text-muted">
          <Ruler className="mt-px size-4 shrink-0 text-brass" aria-hidden="true" />
          <span>
            {t.realSize(widthCm)}
            {ready && <>. {t.arHint}</>}
          </span>
        </p>
      )}
    </div>
  )
}

/** Small "3D" mark on dish pictures in the lists. */
export function ModelChip({ lang }: { lang: Lang }) {
  return (
    <span
      title={ui(lang).view3d}
      className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-zellige-deep/90 px-1.5 py-0.5 text-[10.5px] font-bold tracking-wide text-paper shadow-sm"
    >
      <Box className="size-3" strokeWidth={2.4} aria-hidden="true" />
      3D
      <span className="sr-only">: {ui(lang).view3d}</span>
    </span>
  )
}
