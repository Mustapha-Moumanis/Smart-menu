import type { Lang } from '../data/menu'

/** Relative link to the guest menu page, e.g. `./menu.html?table=7&lang=fr`. */
export function menuHref(opts: { table?: string; lang?: Lang } = {}) {
  const params = new URLSearchParams()
  if (opts.table) params.set('table', opts.table)
  if (opts.lang) params.set('lang', opts.lang)
  const q = params.toString()
  return `./menu.html${q ? `?${q}` : ''}`
}

/** Full address of the menu page for a QR code, next to wherever this page is hosted. */
export function menuUrl(table: string) {
  try {
    const url = new URL(menuHref({ table }), window.location.href)
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href
  } catch {
    /* unusual base URL (e.g. a sandboxed preview) */
  }
  return menuHref({ table })
}
