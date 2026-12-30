import type { MessageKey } from '../i18n/message.ts'
import { useText } from '../i18n/use-text.ts'
import { isMac } from './shortcuts.ts'

const keyNames: Record<string, MessageKey> = {
  Shift: 'key.shift',
  Del: 'key.delete',
  Arrows: 'key.arrows',
  drag: 'key.drag',
}

/** Returns a function that gives the names of the keys in "Ctrl Z", in the current language. */
export function useKeys() {
  const text = useText()
  return (keys: string) =>
    keys.split(' ').map((key) => {
      if (key === 'Ctrl') return isMac ? '⌘' : text('key.ctrl')
      return keyNames[key] ? text(keyNames[key]) : key
    })
}
