import { i18n } from './i18n/i18n.ts'
import { pseudo, pseudoLanguage } from './i18n/pseudo.ts'

/** Only in the build made for browser tests. Open the app with ?lang=en-XA for the test language. */
export async function installTestHooks() {
  i18n.addResourceBundle(pseudoLanguage, 'translation', pseudo)
  const language = new URLSearchParams(location.search).get('lang')
  if (language) await i18n.changeLanguage(language)
}
