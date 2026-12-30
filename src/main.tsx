import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import App from './App.tsx'
import { i18n } from './i18n/i18n.ts'
import { connectStorage } from './state/saving.ts'
import './index.scss'

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

if (import.meta.env.MODE === 'test-language') {
  const { startTestLanguage } = await import('./i18n/test-language.ts')
  await startTestLanguage()
}

connectStorage()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
