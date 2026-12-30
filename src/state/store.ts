import type { Geometry } from '../engine/geometry.ts'
import type { Handle } from '../engine/resize.ts'
import type { Scene } from '../engine/scene.ts'
import type { SceneFile } from '../scenes/scene-file.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { startHistory, type History } from './history.ts'

export interface AppState {
  /** What the Stage shows. */
  scene: Scene
  history: History
  /** Saved in the browser, but not undone. */
  view: View
  /** Neither saved nor undone. */
  session: Session
}

export interface ViewAngle {
  tilt: number
  turn: number
}

export const defaultAngle: ViewAngle = { tilt: 54, turn: -32 }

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
  /** Shows dashed outlines around every stacking context on the 2D Stage. */
  showContexts: boolean
  /** Manual zoom percentage (50 to 200), or null when fitted to the Stage. */
  zoom: number | null
  /** Camera angle of the 3D view, in degrees. */
  angle: ViewAngle
  /** Theme override, or system to follow the browser setting. */
  theme: Theme
}

export const themes = ['system', 'light', 'dark'] as const
export type Theme = (typeof themes)[number]

export const panelTabs = ['layers', 'properties', 'explain'] as const
export type PanelTab = (typeof panelTabs)[number]

export const explanationViews = ['explain', 'css'] as const
export type ExplanationView = (typeof explanationViews)[number]

export interface ContextMenuRequest {
  kind: 'box' | 'stage'
  boxId: string | null
  source: 'stage' | 'layers'
  point: { x: number; y: number } | null
  anchor: HTMLElement
}

export interface Session {
  geometry: Geometry | null
  /** The scene that `geometry` belongs to. For a moment, it can be older than `scene`. */
  measured: Scene | null
  helpOpen: boolean
  /** What the pointer is doing on the Stage: moving a box, or pulling one of its handles. */
  gesture: 'move' | Handle | null
  /** The box whose row in the layer tree is under the pointer. */
  pointed: string | null
  /** Whether the 3D view is shown over the 2D Stage. Not saved across reloads. */
  is3d: boolean
  /** Zoom percentage calculated to fit the current scene inside the visible Stage area. */
  fitZoom: number
  /** Active right-click or keyboard context menu, if any. */
  contextMenu: ContextMenuRequest | null
  /** Requests inline renaming in the Layers tree. */
  renameLayerId: string | null
}

export const defaultInspectorWidth = 316

export function createState({
  scene,
  selected,
}: Pick<SceneFile, 'scene' | 'selected'>): AppState {
  return {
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
      showContexts: false,
      zoom: null,
      angle: { ...defaultAngle },
      theme: 'system',
    },
    session: {
      geometry: null,
      measured: null,
      helpOpen: false,
      gesture: null,
      pointed: null,
      is3d: false,
      fitZoom: 100,
      contextMenu: null,
      renameLayerId: null,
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
