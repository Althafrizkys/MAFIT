import { motionAllowed } from '../lib/motion.ts'

export type ThemePreference = 'dark' | 'light' | 'system'

const STORAGE_KEY = 'mafit.theme'

export function getThemePreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'dark' || value === 'light') return value
  } catch {
    // Storage unavailable: fall back to System.
  }
  return 'system'
}

export function applyTheme(preference: ThemePreference): void {
  const root = document.documentElement
  if (preference === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', preference)

  // Keep the browser / status bar color in sync with the active background.
  requestAnimationFrame(() => {
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg)
  })
}

export function setThemePreference(preference: ThemePreference): void {
  try {
    if (preference === 'system') localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, preference)
  } catch {
    // Storage unavailable: the choice applies for this session only.
  }
  // Colours fade to the new theme, only for this change (index.css).
  if (motionAllowed()) {
    const root = document.documentElement
    root.dataset.themeFade = ''
    window.setTimeout(() => delete root.dataset.themeFade, 350)
  }
  applyTheme(preference)
}

export function initTheme(): void {
  applyTheme(getThemePreference())
  window
    .matchMedia('(prefers-color-scheme: light)')
    .addEventListener('change', () => applyTheme(getThemePreference()))
}
