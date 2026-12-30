import { userEvent, type Locator } from 'vitest/browser'
import { isMac } from '../shell/shortcuts.ts'

export const focus = (locator: Locator) =>
  (locator.element() as HTMLElement).focus()

export const getBox = (id: string) =>
  document.querySelector<HTMLElement>(`[data-box="${id}"]`)!

export const getFrame = () => document.querySelector('[data-part="frame"]')!

export const getCanvas = () => document.querySelector('[data-part="canvas"]')!

/** Presses keys while holding Ctrl, or Cmd on a Mac. */
export function pressWithCtrl(keys: string) {
  const ctrl = isMac ? 'Meta' : 'Control'
  return userEvent.keyboard(`{${ctrl}>}${keys}{/${ctrl}}`)
}
