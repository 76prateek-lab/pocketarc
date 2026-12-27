import type { ColorTheme } from '@/types/settings'

const THEME_KEY = 'pocketarc-color-theme'
/** Held 'system' for every visitor, so only light and dark are read from it. */
const OLD_THEME_KEY = 'pocketgba-color-theme'
export type ResolvedTheme = Exclude<ColorTheme, 'system'>

export function resolveTheme(theme: ColorTheme): ResolvedTheme {
  if (theme !== 'system') return theme
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: ColorTheme) {
  const resolved = resolveTheme(theme)
  document.documentElement.dataset.theme = resolved
  document.documentElement.style.colorScheme = resolved
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#131617' : '#F1F3F2')
  try { localStorage.setItem(THEME_KEY, theme) } catch { /* IndexedDB remains the source of truth. */ }
  window.dispatchEvent(new CustomEvent('pocketgba-theme-change', { detail: resolved }))
  return resolved
}

export function initializeTheme() {
  let theme: ColorTheme = 'light'
  try { const stored = localStorage.getItem(THEME_KEY) ?? localStorage.getItem(OLD_THEME_KEY)?.replace('system', 'light'); if (stored === 'light' || stored === 'dark' || stored === 'system') theme = stored } catch { /* Start in light. */ }
  applyTheme(theme)
}
