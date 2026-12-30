import type { Scene } from '../engine/scene.ts'
import type { SceneFile } from '../scenes/scene-file.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'

/** Edges in pixels from the top left corner of the Stage canvas. */
export interface Edges {
  left: number
  top: number
  right: number
  bottom: number
}

/** Where the browser put everything, at the current scroll position. */
export interface Geometry {
  boxes: Record<string, Edges>
  /** The visible part of the canvas. */
  frame: Edges
}

export interface AppState {
  /** What undo restores. */
  scene: Scene
  /** Saved in the browser, but not undone. */
  view: View
  /** Neither saved nor undone. */
  session: Session
}

export interface View {
  selected: string | null
  /** Only counts in the wide layout. */
  panelsHidden: boolean
  /** The width the user chose. A small window can show less. */
  inspectorWidth: number
  /** The panel shown under the Stage in the narrow layout. */
  tab: PanelTab
}

export type PanelTab = 'layers' | 'properties' | 'explain'

export interface Session {
  geometry: Geometry | null
  helpOpen: boolean
}

export const defaultInspectorWidth = 316

export function createState({ scene, selected }: SceneFile): AppState {
  return {
    scene,
    view: {
      selected,
      panelsHidden: false,
      inspectorWidth: defaultInspectorWidth,
      tab: 'explain',
    },
    session: { geometry: null, helpOpen: false },
  }
}

export function createStore<State extends object>(initial: State) {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set(change: Partial<State>) {
      state = { ...state, ...change }
      for (const listener of listeners) listener()
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

export const store = createStore(createState(zIndexTrap))

export function changeView(change: Partial<View>) {
  store.set({ view: { ...store.get().view, ...change } })
}

export function changeSession(change: Partial<Session>) {
  store.set({ session: { ...store.get().session, ...change } })
}
