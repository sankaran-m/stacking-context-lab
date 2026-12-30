import { isPinned } from '../engine/containing-block.ts'
import type { Vector } from '../engine/geometry.ts'
import { moveBox } from '../engine/move.ts'
import { resizeBox, type Handle } from '../engine/resize.ts'
import { findBox, type Scene } from '../engine/scene.ts'
import { beginGesture, endGesture, probe } from '../state/commands.ts'
import { makeRelative } from '../state/property-commands.ts'
import { store } from '../state/store.ts'
import { showMessage } from '../ui/Messages/message-manager.ts'
import { trackPointer, type PointerMove } from './track-pointer.ts'

/** A press only becomes a drag once the pointer has travelled this far. */
const dragDistance = 4

interface StageElements {
  frame: HTMLElement
  scroller: HTMLElement
}

/** What a gesture works from until it ends, so that going back undoes it exactly. */
function takeSnapshot(id: string) {
  const { scene, session } = store.get()
  const found = findBox(scene, id)
  if (!found || !session.geometry) return null
  const { box, parent } = found
  const { geometry } = session
  return { scene, geometry, box, pinned: isPinned(box, parent) }
}

export function startMove(
  event: PointerEvent,
  id: string,
  { frame, scroller }: StageElements,
) {
  let start: ReturnType<typeof takeSnapshot> = null
  let latest: Scene | null = null

  const stop = trackPointer(
    event,
    scroller,
    (move) => {
      if (!start) {
        if (Math.hypot(move.pointer.x, move.pointer.y) < dragDistance) return
        start = takeSnapshot(id)
        if (!start) return stop()
        if (start.box.position === 'static') {
          stop()
          return explainStaticBox(id, start.box.name)
        }
        // Keeps the cursor and the events on the Stage, wherever the pointer goes.
        frame.setPointerCapture(event.pointerId)
        beginGesture('move', stop)
      }
      const by = distanceOf(move, start.pinned)
      latest = moveBox(start.scene, id, by, start.geometry)
      probe(latest)
    },
    () => {
      if (latest) endGesture(latest)
    },
  )
}

export function startResize(
  event: PointerEvent,
  id: string,
  handle: Handle,
  { frame, scroller }: StageElements,
) {
  const start = takeSnapshot(id)
  if (!start) return
  let latest = start.scene

  // The handles are drawn again while the box changes, so the frame holds the pointer instead.
  frame.setPointerCapture(event.pointerId)
  const stop = trackPointer(
    event,
    scroller,
    (move) => {
      const by = distanceOf(move, start.pinned)
      latest = resizeBox(
        start.scene,
        id,
        handle,
        by,
        start.geometry,
        !move.shiftKey,
      )
      probe(latest)
    },
    () => endGesture(latest),
  )
  beginGesture(handle, stop)
}

/** A box that scrolls has to move by the scrolled distance too, to stay under the pointer. */
function distanceOf(
  { pointer, scrolled }: PointerMove,
  pinned: boolean,
): Vector {
  return pinned
    ? pointer
    : { x: pointer.x + scrolled.x, y: pointer.y + scrolled.y }
}

export function explainStaticBox(id: string, name: string) {
  showMessage(
    { key: 'message.staticBox', values: { name } },
    { label: 'message.makeRelative', run: () => makeRelative(id) },
  )
}
