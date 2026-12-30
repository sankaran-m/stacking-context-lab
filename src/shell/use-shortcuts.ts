import { useEffect } from 'react'
import { registerShortcuts, type Shortcut } from './shortcuts.ts'

/** Adds a feature's shortcuts while its component is shown. Pass a list that never changes. */
export function useShortcuts(shortcuts: Shortcut[]) {
  useEffect(() => registerShortcuts(shortcuts), [shortcuts])
}
