import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import './index.scss'
import App from './App.tsx'
import { assertDefined } from './engine/assert-defined.ts'
import { i18n } from './i18n/i18n.ts'
import { ErrorBoundary } from './shell/ErrorBoundary.tsx'
import { connectTheme } from './shell/theme.ts'
import { connectStorage } from './state/saving.ts'

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

if (import.meta.env.MODE === 'test-language') {
  const { startTestLanguage } = await import('./i18n/test-language.ts')
  await startTestLanguage()
}

connectStorage()
connectTheme()

const root = assertDefined(document.getElementById('root'), 'root element')
createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
