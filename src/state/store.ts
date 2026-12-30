import type { Geometry } from '../engine/geometry.ts'
import type { Handle } from '../engine/resize.ts'
import type { Scene } from '../engine/scene.ts'
import type { SceneFile } from '../scenes/scene-file.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { startHistory, type History } from './history.ts'

export interface AppState {
  /** The scene that was opened last, as it is before any change. */
  file: SceneFile
  /** What the Stage shows. */
  scene: Scene
  history: History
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
  /** Boxes whose children are hidden in the layer tree. */
  folded: string[]
  /** What the explanation panel shows for the selected box. */
  explanation: ExplanationView
  /** Shows the whole introduction in the narrow layout. The wide layout always does. */
  introductionOpen: boolean
}

export const panelTabs = ['layers', 'properties', 'explain'] as const
export type PanelTab = (typeof panelTabs)[number]

export const explanationViews = ['explain', 'css'] as const
export type ExplanationView = (typeof explanationViews)[number]

export interface Session {
  geometry: Geometry | null
  /** The scene that `geometry` belongs to. For a moment, it can be older than `scene`. */
  measured: Scene | null
  helpOpen: boolean
  /** What the pointer is doing on the Stage: moving a box, or pulling one of its handles. */
  gesture: 'move' | Handle | null
  /** The box whose row in the layer tree is under the pointer. */
  pointed: string | null
}

export const defaultInspectorWidth = 316

export function createState(file: SceneFile): AppState {
  const { scene, selected } = file
  return {
    file,
    scene,
    history: startHistory(scene),
    view: {
      selected,
      panelsHidden: false,
      inspectorWidth: defaultInspectorWidth,
      tab: 'explain',
      folded: [],
      explanation: 'explain',
      introductionOpen: false,
    },
    session: {
      geometry: null,
      measured: null,
      helpOpen: false,
      gesture: null,
      pointed: null,
    },
  }
}

export function createStore<State extends object>(initial: State) {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set: (change: Partial<State>) => {
      state = { ...state, ...change }
      for (const listener of listeners) listener()
    },
    subscribe: (listener: () => void) => {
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
