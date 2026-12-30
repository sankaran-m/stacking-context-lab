import { flushSync } from 'react-dom'
import { assertDefined } from '../engine/assert-defined.ts'
import type { Geometry, Vector } from '../engine/geometry.ts'
import { giveBackRoom } from '../engine/growth.ts'
import { moveBox } from '../engine/move.ts'
import { changeBox, findBox, type Scene } from '../engine/scene.ts'
import { record, stepBack, stepForward, type History } from './history.ts'
import { isEqual } from './is-equal.ts'
import {
  changeSession,
  changeView,
  store,
  type AppState,
  type Session,
} from './store.ts'

/** Never call this while React is rendering, only from event handlers and animation frames. */
function draw(change: Partial<AppState>) {
  flushSync(() => store.set(change))
}

export function readGeometry(): Geometry {
  return assertDefined(store.get().session.geometry, 'geometry of the Stage')
}

/**
 * Draws a scene at once and returns where the browser put everything, before the user sees it.
 * It is a draft: `commit` finishes it.
 */
export function probe(scene: Scene): Geometry {
  draw({ scene })
  return readGeometry()
}

/**
 * Finishes a change to the scene. Parents give back the room they no longer need, and undo gets
 * a step. Quick changes with the same tag share one step.
 */
export function commit(scene: Scene, tag?: string) {
  cancelGesture()
  const settled = giveBackRoom(scene, probe(scene).boxes)
  const { history } = store.get()
  draw(
    isEqual(settled, history.present)
      ? { scene: history.present }
      : {
          scene: settled,
          history: record(history, settled, performance.now(), tag),
        },
  )
}

export function undo() {
  restore(stepBack)
}

export function redo() {
  restore(stepForward)
}

/** Takes back an unfinished drag or resize too, because it started from the scene of now. */
function restore(step: (history: History) => History) {
  cancelGesture()
  const history = step(store.get().history)
  draw({ scene: history.present, history })
  const { selected } = store.get().view
  if (selected !== null && !findBox(history.present, selected)) select(null)
}

let stopGesture = () => {}

/** Starts a drag or resize. `stop` is called if something else ends it. */
export function beginGesture(
  gesture: NonNullable<Session['gesture']>,
  stop: () => void,
) {
  stopGesture = stop
  changeSession({ gesture })
}

export function endGesture(scene: Scene) {
  changeSession({ gesture: null })
  commit(scene)
}

/** Ends a drag or resize without keeping its result. */
export function cancelGesture() {
  if (store.get().session.gesture === null) return
  stopGesture()
  changeSession({ gesture: null })
}

export function select(id: string | null) {
  if (store.get().view.selected !== id) changeView({ selected: id })
}

export function nudge(id: string, by: Vector) {
  const { scene } = store.get()
  commit(moveBox(scene, id, by, readGeometry()), `nudge ${id}`)
}

/** A static box stays where it is, but `left` and `top` can move it from then on. */
export function makeRelative(id: string) {
  const { scene } = store.get()
  if (!findBox(scene, id)) return
  commit(changeBox(scene, id, { position: 'relative', x: 0, y: 0 }))
}
