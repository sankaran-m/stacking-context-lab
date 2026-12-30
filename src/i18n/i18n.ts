import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'

export const i18n = i18next.createInstance()

void i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources: { en: { translation: en } },
  // The texts are already in the bundle, so there is nothing to wait for.
  initAsync: false,
  // React escapes every text it renders.
  interpolation: { escapeValue: false },
})
