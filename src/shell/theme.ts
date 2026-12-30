import { useEffect, useState } from 'react'
import { changeView, store, type Theme } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'

const darkQuery = '(prefers-color-scheme: dark)'

export function isDarkTheme(theme: Theme): boolean {
  if (theme === 'dark') return true
  if (theme === 'light') return false
  return window.matchMedia(darkQuery).matches
}

export function applyTheme(theme: Theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}

/** Applies the saved theme right away and keeps the root attribute in sync. */
export function connectTheme() {
  applyTheme(store.get().view.theme)
  let current = store.get().view.theme
  return store.subscribe(() => {
    const next = store.get().view.theme
    if (next === current) return
    current = next
    applyTheme(next)
  })
}

export function toggleTheme() {
  const next: Theme = isDarkTheme(store.get().view.theme) ? 'light' : 'dark'
  changeView({ theme: next })
  applyTheme(next)
}

export function useIsDark(): boolean {
  const theme = useApp((state) => state.view.theme)
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia(darkQuery).matches,
  )

  useEffect(() => {
    const media = window.matchMedia(darkQuery)
    const onChange = (event: MediaQueryListEvent) =>
      setSystemDark(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return theme === 'system' ? systemDark : theme === 'dark'
}
