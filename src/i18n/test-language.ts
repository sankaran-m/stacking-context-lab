import { i18n } from './i18n.ts'
import { pseudo, pseudoLanguage } from './pseudo.ts'

/** Only in the build that tests the language. ?lang=en-XA opens the lab in the test language. */
export async function startTestLanguage() {
  i18n.addResourceBundle(pseudoLanguage, 'translation', pseudo)
  const language = new URLSearchParams(location.search).get('lang')
  if (language) await i18n.changeLanguage(language)
}
