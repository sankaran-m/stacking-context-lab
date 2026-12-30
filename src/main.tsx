import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import App from './App.tsx'
import { i18n } from './i18n/i18n.ts'
import './index.scss'

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language
})

if (import.meta.env.MODE === 'e2e') {
  const { installTestHooks } = await import('./test-hooks.ts')
  await installTestHooks()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
