import { useSyncExternalStore } from 'react'
import { store, type AppState } from './store.ts'

/**
 * Reads one value from the store. The component renders again only when that value changes, so
 * `select` must return a stored value, not a new object.
 */
export function useApp<Value>(select: (state: AppState) => Value): Value {
  return useSyncExternalStore(store.subscribe, () => select(store.get()))
}
