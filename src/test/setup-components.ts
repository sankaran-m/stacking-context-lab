import '@fontsource-variable/inter/wght.css'
import { afterEach, expect, vi } from 'vitest'
import { cleanup } from 'vitest-browser-react'
import { i18n } from '../i18n/i18n.ts'
import { pseudo, pseudoLanguage } from '../i18n/pseudo.ts'
import '../index.scss'
import { compareRects } from './compare-rects.ts'
import { resetApp } from './reset-app.ts'

expect.addEqualityTesters([compareRects])

// Components are tested with the real theme, fonts and texts.
i18n.addResourceBundle(pseudoLanguage, 'translation', pseudo)

// Every test starts clean, also after one that failed halfway.
afterEach(async () => {
  await cleanup()
  await resetApp()
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.removeAttribute('style')
})
