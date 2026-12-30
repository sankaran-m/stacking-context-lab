import {
  appendChild,
  insertCopy,
  neighborOf,
  removeBox,
  reorderBox as reorder,
} from '../engine/arrange.ts'
import { edgesOf, type Edges, type Vector } from '../engine/geometry.ts'
import { moveBox } from '../engine/move.ts'
import { firstFreeName, newBox, newChild } from '../engine/new-boxes.ts'
import { hasChildren, relocate, type Place } from '../engine/relocate.ts'
import {
  changeBox,
  createId,
  findBox,
  maxNameLength,
  type Scene,
} from '../engine/scene.ts'
import { toPlainText } from '../i18n/format.ts'
import { i18n } from '../i18n/i18n.ts'
import type { Message } from '../i18n/message.ts'
import { showMessage } from '../ui/Messages/message-manager.ts'
import { commit, probe, readGeometry, select, undo } from './commands.ts'
import { store } from './store.ts'

const text = (message: Message) => toPlainText(i18n, message)

/** Finishes adding a box: moves it as far as its limits allow, and selects it. */
function settle(scene: Scene, id: string, offset: Vector) {
  commit(moveBox(scene, id, offset, probe(scene)))
  select(id)
}

export function addBox() {
  const { scene } = store.get()
  const name = firstFreeName(scene, (place) => {
    const letter = place <= 26 ? String.fromCharCode(64 + place) : place
    return text({ key: 'newName.box', values: { letter } })
  })
  const { frame } = readGeometry()
  const { box, offset } = newBox(scene, frame, { id: createId(), name })
  settle({ ...scene, boxes: [...scene.boxes, box] }, box.id, offset)
}

/** Adds a child to a box, or beside it if the box is a child itself. */
export function addChild(id: string) {
  const { scene } = store.get()
  const found = findBox(scene, id)
  if (!found) return
  const parent = found.parent ?? found.box
  const name = firstFreeName(scene, (number) =>
    text({ key: 'newName.child', values: { number } }),
  )
  const { box, offset } = newChild(parent, { id: createId(), name })
  settle(appendChild(scene, parent.id, box), box.id, offset)
}

/** Copies a box with its children, and returns the id of the copy. */
export function duplicateBox(id: string) {
  const { scene } = store.get()
  const found = findBox(scene, id)
  if (!found) return null
  const copy = { id: createId(), name: nameCopy(found.box.name) }
  settle(insertCopy(scene, id, copy), copy.id, { x: 24, y: 24 })
  return copy.id
}

/** Shortens the name and not the word "copy", so a copy always says what it is. */
function nameCopy(name: string) {
  const nameOf = (name: string) =>
    text({ key: 'newName.copy', values: { name } })
  // Split into whole characters, because some of them are two units long in a string.
  const characters = [...name]
  const excess = [...nameOf(name)].length - maxNameLength
  if (excess <= 0) return nameOf(name)
  return nameOf(characters.slice(0, -excess).join('').trimEnd())
}

export function deleteBox(id: string) {
  const { scene } = store.get()
  const found = findBox(scene, id)
  if (!found) return
  const { name } = found.box
  commit(removeBox(scene, id))
  select(neighborOf(scene, id))
  offerUndo({ key: 'message.deleted', values: { name } })
}

export function reorderBox(id: string, by: -1 | 1) {
  commit(reorder(store.get().scene, id, by), `reorder ${id}`)
}

/** Moves a box to another place in the layer list. It stays where it is on screen, if it can. */
export function moveLayer(id: string, place: Place) {
  const { scene } = store.get()
  const found = findBox(scene, id)
  const goal = place.target === null ? null : findBox(scene, place.target)
  if (!found || goal === undefined || place.target === id) return
  const { box, parent } = found
  const newParent = place.side === 'inside' ? goal?.box : goal?.parent

  if (newParent && place.side === 'inside' && goal?.parent) {
    showMessage({ key: 'message.oneLevelDeep' })
    return
  }
  if (newParent && hasChildren(box)) {
    showMessage({ key: 'message.hasChildren', values: { name: box.name } })
    return
  }
  const before = edgesOf(readGeometry().boxes, id)
  const moved = relocate(scene, id, place)
  const isSameParent = newParent?.id === parent?.id
  const followsFlow = box.position === 'static' || box.position === 'sticky'
  commit(isSameParent || followsFlow ? moved : holdInPlace(moved, id, before))
  select(id)
  if (isSameParent) return
  const { name } = box
  offerUndo(
    newParent
      ? { key: 'message.movedInto', values: { name, parent: newParent.name } }
      : { key: 'message.movedToStage', values: { name } },
  )
}

/** Changes the offsets of a box so that it is drawn where it was before. */
function holdInPlace(scene: Scene, id: string, before: Edges): Scene {
  const { left, top } = edgesOf(probe(scene).boxes, id)
  const box = findBox(scene, id)?.box
  if (!box) return scene
  return changeBox(scene, id, {
    x: Math.round(box.x + before.left - left),
    y: Math.round(box.y + before.top - top),
  })
}

export function rename(id: string, typed: string) {
  commit(
    changeBox(store.get().scene, id, { name: toName(typed) }),
    `name ${id}`,
  )
}

/** A box always has a name, so that it can be found and spoken. */
export function toName(typed: string) {
  const name = [...typed.trim()].slice(0, maxNameLength).join('')
  return name || text({ key: 'newName.untitled' })
}

/**
 * Shows a message that can take back the change that was just made. It closes with the next
 * step in the history, so its button can never take back a different change.
 */
function offerUndo(message: Message) {
  const { history } = store.get()
  const close = showMessage(message, { label: 'shell.undo', run: undo })
  const stop = store.subscribe(() => {
    if (store.get().history === history) return
    stop()
    close()
  })
}
