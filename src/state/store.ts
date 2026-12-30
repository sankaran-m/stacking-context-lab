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
  view: { selected: string | null }
  /** Neither saved nor undone. */
  session: { geometry: Geometry | null }
}

export function createState({ scene, selected }: SceneFile): AppState {
  return { scene, view: { selected }, session: { geometry: null } }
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
