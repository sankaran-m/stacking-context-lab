import { useSyncExternalStore } from 'react'

function subscribe(listener: () => void) {
  window.addEventListener('resize', listener)
  return () => window.removeEventListener('resize', listener)
}

/** Reads a value that depends on the size of the window. */
export function useWindow<Value>(read: () => Value): Value {
  return useSyncExternalStore(subscribe, read)
}

/** The same limit as the `narrow` mixin in src/styles. */
export const isNarrow = () => window.matchMedia('(width <= 960px)').matches
