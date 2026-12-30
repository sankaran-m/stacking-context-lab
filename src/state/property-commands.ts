import { findAnchor } from '../engine/containing-block.ts'
import { edgesOf, type Geometry } from '../engine/geometry.ts'
import { makeRoomForAll } from '../engine/growth.ts'
import { moveBox, moveIntoFrame } from '../engine/move.ts'
import { sizeOf } from '../engine/resize.ts'
import {
  changeBox,
  findBox,
  maxStickyTop,
  maxZIndex,
  sizeLimits,
  type BoxColor,
  type Display,
  type Option,
  type ParentBox,
  type Position,
  type Scene,
  type TopLayer,
} from '../engine/scene.ts'
import { showMessage } from '../ui/Messages/message-manager.ts'
import { commit, probe, readGeometry } from './commands.ts'
import { holdChildrenInPlace, holdInPlace } from './hold-in-place.ts'
import { store } from './store.ts'

const readBox = (id: string) => findBox(store.get().scene, id)?.box

/** Changes a box. If its children then count from something else, they stay in place on screen. */
export function changeProperties(id: string, change: Partial<ParentBox>) {
  if (!readBox(id)) return
  const before = readState()
  finish(id, changeBox(before.scene, id, change), before)
}

/** The scene and where everything is. Read it before `probe` draws a draft, which replaces both. */
function readState() {
  return { scene: store.get().scene, geometry: readGeometry() }
}

function finish(
  id: string,
  changed: Scene,
  { scene, geometry }: ReturnType<typeof readState>,
) {
  const { held, messages } = holdChildrenInPlace(scene, changed, id, geometry)
  commit(isOpened(scene, held, id) ? openUp(held, id) : held)
  if (messages.length > 0) showMessage(messages)
}

/** Whether a parent does not cut off its children any more. */
function isOpened(before: Scene, after: Scene, id: string) {
  const isClipping = ({ boxes }: Scene) =>
    boxes.some((parent) => parent.id === id && parent.clip)
  return isClipping(before) && !isClipping(after)
}

/** Makes room on the left and top for children that were cut off. The rest follows by itself. */
function openUp(scene: Scene, id: string): Scene {
  const { boxes } = probe(scene)
  return {
    ...scene,
    boxes: scene.boxes.map((parent) =>
      parent.id === id ? makeRoomForAll(parent, boxes) : parent,
    ),
  }
}

/** Cuts off everything outside a parent, or draws it again. */
export function setClip(id: string, clip: boolean) {
  changeProperties(id, { clip })
}

/**
 * Keeps the box in place on screen, unless it becomes static. A static box remembers its
 * offsets, so that going back to the position it had puts it in the same place.
 */
export function setPosition(id: string, position: Position) {
  const { scene } = store.get()
  const found = findBox(scene, id)
  if (!found || found.box.position === position) return
  const { box } = found
  if (position === 'static') {
    return changeProperties(id, { position, positionBefore: box.position })
  }
  const change = { position, positionBefore: undefined }
  const changed = changeBox(scene, id, change)
  const last = box.positionBefore ?? box.position
  const keepsOffsets =
    last === position || (startsFromFlow(last) && startsFromFlow(position))
  const before = readState()
  finish(
    id,
    keepsOffsets ? changed : holdFromNewAnchor(changed, id, before.geometry),
    before,
  )
}

/** Keeps a box in place that counts its offsets from something else after a change. */
function holdFromNewAnchor(changed: Scene, id: string, { boxes }: Geometry) {
  const held = holdInPlace(changed, id, edgesOf(boxes, id))
  const found = findBox(held, id)
  return found && findAnchor(found.box, found.parent) === 'frame'
    ? moveIntoFrame(held, id, probe(held))
    : held
}

/** Opens a box in the top layer, or closes it with null. It is `fixed` from then on. */
export function setTopLayer(id: string, topLayer: TopLayer | null) {
  const { scene } = store.get()
  const found = findBox(scene, id)
  if (!found) return
  const { box, parent } = found
  const change = {
    topLayer,
    position: 'fixed',
    positionBefore: undefined,
  } as const
  const changed = changeBox(scene, id, change)
  const isSameAnchor =
    findAnchor(box, parent) === findAnchor({ ...box, ...change }, parent)
  const before = readState()
  finish(
    id,
    isSameAnchor ? changed : holdFromNewAnchor(changed, id, before.geometry),
    before,
  )
}

/** Renders a child at the end of the Stage canvas via a portal, or returns it to its parent. */
export function setPortal(id: string, portal: boolean) {
  const { scene } = store.get()
  const found = findBox(scene, id)
  if (!found?.parent || found.box.topLayer) return
  const { box, parent } = found
  if (Boolean(box.portal) === portal) return
  const change = { portal }
  const changed = changeBox(scene, id, change)
  const isSameAnchor =
    findAnchor(box, parent) === findAnchor({ ...box, ...change }, parent)
  const before = readState()
  finish(
    id,
    isSameAnchor ? changed : holdFromNewAnchor(changed, id, before.geometry),
    before,
  )
}

/** The offsets of relative and sticky boxes both start from their place in normal flow. */
const startsFromFlow = (position: Position) =>
  position === 'relative' || position === 'sticky'

/** A static box stays where it is, but `left` and `top` can move it from then on. */
export function makeRelative(id: string) {
  const change = { position: 'relative', x: 0, y: 0 } as const
  changeProperties(id, { ...change, positionBefore: undefined })
}

export function setZIndex(id: string, value: number | null) {
  const zIndex = value === null ? null : limit(value, -maxZIndex, maxZIndex)
  commit(changeBox(store.get().scene, id, { zIndex }), `z-index ${id}`)
}

/** Turning `auto` off brings back the last number that undo still knows, or 1. */
export function setAuto(id: string, isAuto: boolean) {
  const { scene, history } = store.get()
  const last = history.past
    .map((past) => findBox(past, id)?.box.zIndex)
    .findLast((zIndex) => typeof zIndex === 'number')
  commit(changeBox(scene, id, { zIndex: isAuto ? null : (last ?? 1) }))
}

export function setOption(id: string, option: Option, isOn: boolean) {
  const box = readBox(id)
  if (!box || !('options' in box)) return
  changeProperties(id, { options: { ...box.options, [option]: isOn } })
}

export function setOffset(id: string, side: 'x' | 'y', value: number) {
  const box = readBox(id)
  if (!box) return
  const by = { x: 0, y: 0, [side]: value - box[side] }
  const { scene } = store.get()
  commit(moveBox(scene, id, by, readGeometry()), `${side} ${id}`)
}

export function setSize(id: string, side: 'width' | 'height', value: number) {
  const box = readBox(id)
  if (!box) return
  const limits = 'children' in box ? sizeLimits.parent : sizeLimits.child
  const [least, most] = limits[side]
  const change = { [side]: limit(value, least, most) }
  commit(changeBox(store.get().scene, id, change), `${side} ${id}`)
}

export function setStickyTop(id: string, value: number) {
  const change = { stickyTop: limit(value, 0, maxStickyTop) }
  commit(changeBox(store.get().scene, id, change), `top ${id}`)
}

export function setColor(id: string, color: BoxColor) {
  commit(changeBox(store.get().scene, id, { color }))
}

/** Changes how a box lays out its children, or the Stage with null. */
export function setDisplay(id: string | null, display: Display) {
  const { scene } = store.get()
  commit(
    id === null ? { ...scene, display } : changeBox(scene, id, { display }),
  )
}

/** Stores the size that a parent has grown to, so it stays when its children move away. */
export function keepSize(id: string) {
  const box = readBox(id)
  if (!box || !('children' in box)) return
  const { width, height } = sizeOf(edgesOf(readGeometry().boxes, id))
  const { extraLeft, extraTop } = box
  const change: Partial<ParentBox> = {
    width: limit(width, ...sizeLimits.parent.width),
    height: limit(height, ...sizeLimits.parent.height),
    extraLeft: 0,
    extraTop: 0,
    // The added room was padding, which moved the children in normal flow.
    children: box.children.map((child) =>
      startsFromFlow(child.position)
        ? { ...child, x: child.x + extraLeft, y: child.y + extraTop }
        : child,
    ),
  }
  commit(changeBox(store.get().scene, id, change))
}

function limit(value: number, least: number, most: number) {
  return Math.max(least, Math.min(most, Math.round(value)))
}
