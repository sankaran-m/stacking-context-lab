import type { MessageKey } from '../i18n/message.ts'
import { createStore } from '../state/store.ts'

/**
 * Keys are written as in "Ctrl Shift Z", with one space between them. "Ctrl" stands for Cmd on a
 * Mac. Symbols are written as typed, so it is "?" and not "Shift /".
 */
export interface Shortcut {
  /** What help calls it. */
  label: MessageKey
  /** The keys that help shows. */
  keys: string[]
  /** What each combination does. Leave it out for keys that a box or a list handles itself. */
  actions?: Record<string, (event: KeyboardEvent) => void>
  /** Lets a single key work outside the Stage and the layer tree too. */
  anywhere?: boolean
  /** When false, the shortcut is skipped and the browser keeps the key. */
  when?: () => boolean
}

/** Only some browsers have `userAgentData`, so TypeScript does not know it. */
type Platform = Pick<Navigator, 'platform' | 'userAgent'> & {
  userAgentData?: { platform?: string }
}

/** Whether this device uses Cmd in place of Ctrl. */
export function usesCmd({ platform, userAgent, userAgentData }: Platform) {
  const name = userAgentData?.platform || userAgent || platform
  return /\b(mac|iphone|ipad)/i.test(name)
}

export const isMac = usesCmd(navigator)

const registry = createStore<{ shortcuts: Shortcut[] }>({ shortcuts: [] })
export const subscribeToShortcuts = registry.subscribe
export const listShortcuts = () => registry.get().shortcuts

/** Adds shortcuts to the app and to help. Returns a function that removes them. */
export function registerShortcuts(added: Shortcut[]) {
  registry.set({ shortcuts: [...listShortcuts(), ...added] })
  return () =>
    registry.set({
      shortcuts: listShortcuts().filter((item) => !added.includes(item)),
    })
}

export type KeyPress = Pick<
  KeyboardEvent,
  'key' | 'code' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'
> & { getModifierState: (key: string) => boolean }

/** Writes a key press the way shortcuts are written, or null if no shortcut can match it. */
export function readKeys(event: KeyPress, mac = isMac): string | null {
  // On Windows, AltGr also reports Ctrl. It types symbols, such as "\" on a German keyboard.
  const ctrl = event.ctrlKey && !event.getModifierState('AltGraph')
  if (mac ? ctrl : event.metaKey) return null

  // Letters come from the position of the key when the keyboard types another alphabet.
  const isLatin = /^[ -~]+$/.test(event.key)
  const key = isLatin ? event.key : event.code.replace(/^Key/, '')
  const isSymbol = key.length === 1 && !/[a-z]/i.test(key)
  // Shift and Alt can be part of typing a symbol.
  if (event.altKey && !isSymbol) return null
  return [
    (mac ? event.metaKey : ctrl) && 'Ctrl',
    event.shiftKey && !isSymbol && 'Shift',
    key.length === 1 ? key.toUpperCase() : key,
  ]
    .filter(Boolean)
    .join(' ')
}

const textField =
  'input:not([type="checkbox"], [type="radio"]), textarea, [contenteditable="true"]'

/** Shortcuts with Ctrl work everywhere. Single keys must not get in the way of typing. */
function worksAt(target: Element, keys: string, { anywhere }: Shortcut) {
  if (keys.startsWith('Ctrl ')) return true
  if (target.matches(textField)) return false
  return anywhere || target.closest('[data-shortcuts]') !== null
}

export function runShortcut(event: KeyboardEvent) {
  const keys = event.isComposing ? null : readKeys(event)
  if (!keys || !(event.target instanceof Element)) return
  for (const shortcut of listShortcuts()) {
    const action = shortcut.actions?.[keys]
    if (!action || !worksAt(event.target, keys, shortcut)) continue
    if (shortcut.when && !shortcut.when()) continue
    event.preventDefault()
    action(event)
    return
  }
}
