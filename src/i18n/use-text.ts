import { useTranslation } from 'react-i18next'
import { toPlainText } from './format.ts'
import type { Message, MessageKey } from './message.ts'

/** Returns a function that gives a text as plain words, in the current language. */
export function useText() {
  const { i18n } = useTranslation()
  return (message: MessageKey | Message) =>
    toPlainText(i18n, typeof message === 'string' ? { key: message } : message)
}
