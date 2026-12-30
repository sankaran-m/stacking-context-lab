import {
  boxColors,
  displays,
  findBox,
  maxStickyTop,
  maxZIndex,
  options,
  positions,
  topLayers,
  type ChildBox,
  type ParentBox,
  type Scene,
} from '../engine/scene.ts'
import { fileOf, sceneFiles } from '../scenes/scene-files.ts'
import { startHistory } from './history.ts'
import {
  createState,
  explanationViews,
  panelTabs,
  store,
  themes,
  type View,
  type ViewAngle,
} from './store.ts'
import { maxTilt, maxZoom, minTilt, minZoom } from './view-commands.ts'

export interface SavedData {
  scene: Scene
  view: View
}

/** All sites of one GitHub Pages account share their storage, so the key names the project. */
export const storageKey = 'stacking-context-lab:v1'

/** Restores what was saved, and saves the scene and the view from then on. */
export function connectStorage() {
  const saved = readSaved(readStorage())
  if (saved) {
    const history = startHistory(saved.scene)
    store.set({ ...saved, history })
  }

  let { history, view } = store.get()
  store.subscribe(() => {
    const next = store.get()
    // A drag or resize is saved when it ends, because only then does it reach the history.
    if (next.history.present === history.present && next.view === view) return
    ;({ history, view } = next)
    writeStorage(JSON.stringify({ scene: history.present, view }))
  })
}

// The browser can block storage, or run out of it. The lab then works without saving.

function readStorage() {
  try {
    return localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

function writeStorage(text: string) {
  try {
    localStorage.setItem(storageKey, text)
  } catch {
    // Nothing to do.
  }
}

/** Removes what was saved, so the lab starts with the first scene the next time. */
export function forgetSaved() {
  try {
    localStorage.removeItem(storageKey)
  } catch {
    // Nothing was saved either.
  }
}

/** Checks saved data in full. Returns null if any part of it cannot be used. */
export function readSaved(text: string | null): SavedData | null {
  const data = parse(text)
  if (!isRecord(data) || !isRecord(data.view) || !isScene(data.scene)) {
    return null
  }
  const { scene } = data
  // A setting that is newer than the saved data gets its default.
  const defaults = createState({ ...fileOf(scene), scene }).view
  const view = { ...defaults, ...data.view }
  if (!hasShape(viewChecks)(view)) return null
  if (view.selected === null || findBox(scene, view.selected)) {
    return { scene, view }
  }
  // The box that is selected by default may be gone. Any other unknown box is a mistake.
  return 'selected' in data.view
    ? null
    : { scene, view: { ...view, selected: null } }
}

function parse(text: string | null): unknown {
  try {
    return JSON.parse(text ?? 'null')
  } catch {
    return null
  }
}

type Check = (value: unknown) => boolean
/** One check for each field. TypeScript reports a field that has none. */
type Checks<Shape> = { [Field in keyof Shape]-?: Check }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasShape<Shape>(checks: Checks<Shape>) {
  return (value: unknown): value is Shape =>
    isRecord(value) &&
    Object.entries<Check>(checks).every(([field, check]) => check(value[field]))
}

const isBoolean: Check = (value) => typeof value === 'boolean'
const isText: Check = (value) => typeof value === 'string' && value !== ''
const isOneOf =
  (values: readonly unknown[]): Check =>
  (value) =>
    values.includes(value)
const isBetween =
  (least: number, most: number): Check =>
  (value) =>
    typeof value === 'number' && value >= least && value <= most

// Far more than the lab ever stores, but not enough to break the layout.
const isOffset = isBetween(-10_000, 10_000)
const isRoom = isBetween(0, 10_000)
const isSize = isBetween(1, 10_000)

const isPosition = isOneOf(positions)
const childChecks: Checks<ChildBox> = {
  id: isText,
  name: isText,
  color: isOneOf(boxColors),
  position: isPosition,
  zIndex: (value) =>
    value === null ||
    (Number.isInteger(value) && isBetween(-maxZIndex, maxZIndex)(value)),
  x: isOffset,
  y: isOffset,
  width: isSize,
  height: isSize,
  stickyTop: isBetween(0, maxStickyTop),
  positionBefore: (value) => value === undefined || isPosition(value),
  topLayer: isOneOf([null, ...topLayers]),
  portal: (value) => value === undefined || isBoolean(value),
}

const isDisplay = isOneOf(displays)
const isFile = isOneOf(sceneFiles.map(({ scene }) => scene.file))
const isChild = (value: unknown): value is ChildBox =>
  hasShape(childChecks)(value) && isFixedInTopLayer(value)
const hasParentShape = hasShape<ParentBox>({
  ...childChecks,
  options: (value) =>
    isRecord(value) && options.every((option) => isBoolean(value[option])),
  display: isDisplay,
  clip: isBoolean,
  extraLeft: isRoom,
  extraTop: isRoom,
  children: (value) => Array.isArray(value) && value.every(isChild),
  solid: (value) => value === undefined || isBoolean(value),
})

const isParent = (value: unknown): value is ParentBox =>
  hasParentShape(value) && isFixedInTopLayer(value) && !value.portal

function isFixedInTopLayer({ topLayer, position }: ChildBox) {
  return topLayer === null || position === 'fixed'
}

function isScene(value: unknown): value is Scene {
  if (!isRecord(value) || !isDisplay(value.display)) return false
  if (!isFile(value.file)) return false
  if (!Array.isArray(value.boxes) || !value.boxes.every(isParent)) return false
  const ids = value.boxes.flatMap(({ id, children }) => [
    id,
    ...children.map((child) => child.id),
  ])
  return new Set(ids).size === ids.length
}

const viewChecks: Checks<View> = {
  selected: (value) => value === null || isText(value),
  panelsHidden: isBoolean,
  inspectorWidth: isSize,
  tab: isOneOf(panelTabs),
  folded: (value) => Array.isArray(value) && value.every(isText),
  explanation: isOneOf(explanationViews),
  introductionOpen: isBoolean,
  showContexts: isBoolean,
  zoom: (value) => value === null || isBetween(minZoom, maxZoom)(value),
  angle: hasShape<ViewAngle>({
    tilt: isBetween(minTilt, maxTilt),
    turn: isOffset,
  }),
  theme: isOneOf(themes),
}
