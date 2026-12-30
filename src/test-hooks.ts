import { i18n } from './i18n/i18n.ts'
import { pseudo, pseudoLanguage } from './i18n/pseudo.ts'
import { store } from './state/store.ts'

declare global {
  interface Window {
    testStore?: typeof store
  }
}

/**
 * Only in the build made for browser tests. Open the app with ?lang=en-XA for the test language,
 * and use `testStore` to load a scene.
 */
export async function installTestHooks() {
  window.testStore = store
  i18n.addResourceBundle(pseudoLanguage, 'translation', pseudo)
  const language = new URLSearchParams(location.search).get('lang')
  if (language) await i18n.changeLanguage(language)
}
