import { flushSync } from 'react-dom'
import type { Geometry, Vector } from '../engine/geometry.ts'
import { giveBackRoom } from '../engine/growth.ts'
import { moveBox } from '../engine/move.ts'
import { changeBox, findBox, type Scene } from '../engine/scene.ts'
import { changeView, store } from './store.ts'

/**
 * Draws a scene at once and returns where the browser put everything, before the user sees it.
 * Call it from event handlers and animation frames, never while React is rendering.
 */
export function probe(scene: Scene): Geometry {
  flushSync(() => store.set({ scene }))
  return store.get().session.geometry!
}

/** Finishes a change to the scene. Parents give back the room they no longer need. */
export function commit(scene: Scene) {
  const settled = giveBackRoom(scene, probe(scene).boxes)
  if (settled !== scene) probe(settled)
}

export function select(id: string | null) {
  if (store.get().view.selected !== id) changeView({ selected: id })
}

export function nudge(id: string, by: Vector) {
  const { scene, session } = store.get()
  commit(moveBox(scene, id, by, session.geometry!))
}

/** A static box stays where it is, but `left` and `top` can move it from then on. */
export function makeRelative(id: string) {
  const { scene } = store.get()
  if (!findBox(scene, id)) return
  commit(changeBox(scene, id, { position: 'relative', x: 0, y: 0 }))
}
