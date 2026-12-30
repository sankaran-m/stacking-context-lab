import type { ParseKeys } from 'i18next'
import type en from './en.json'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: typeof en }
  }
}

export type MessageKey = ParseKeys

/** A text that is not in any language yet. The engine returns these instead of sentences. */
export interface Message {
  key: MessageKey
  values?: Record<string, string | number>
  /** Fills <names/> or <reasons/>, and chooses between singular and plural. */
  list?: string[]
}
