import { isPinned } from '../engine/containing-block.ts'
import type { Vector } from '../engine/geometry.ts'
import { moveBox } from '../engine/move.ts'
import { resizeBox, type Handle } from '../engine/resize.ts'
import { findBox } from '../engine/scene.ts'
import { commit, makeRelative, probe } from '../state/commands.ts'
import { changeSession, store } from '../state/store.ts'
import { showMessage } from '../ui/messages.ts'
import { trackPointer, type PointerMove } from './track-pointer.ts'

/** A press only becomes a drag once the pointer has travelled this far. */
const dragDistance = 4

interface StageElements {
  frame: HTMLElement
  scroller: HTMLElement
}

export function startMove(
  event: PointerEvent,
  id: string,
  { frame, scroller }: StageElements,
) {
  const { scene, session } = store.get()
  const found = findBox(scene, id)
  if (!found || !session.geometry) return
  const { geometry } = session
  const { box, parent } = found
  const pinned = isPinned(box, parent)
  const isStatic = box.position === 'static'
  let isDragging = false
  let latest = scene

  trackPointer(
    event,
    scroller,
    (move) => {
      if (!isDragging) {
        if (Math.hypot(move.pointer.x, move.pointer.y) < dragDistance) return
        isDragging = true
        if (isStatic) return explainStaticBox(id, box.name)
        // Keeps the cursor and the events on the Stage, wherever the pointer goes.
        frame.setPointerCapture(event.pointerId)
        changeSession({ gesture: 'move' })
      }
      if (isStatic) return
      latest = moveBox(scene, id, distanceOf(move, pinned), geometry)
      probe(latest)
    },
    () => {
      if (!isDragging || isStatic) return
      changeSession({ gesture: null })
      commit(latest)
    },
  )
}

export function startResize(
  event: PointerEvent,
  id: string,
  handle: Handle,
  { frame, scroller }: StageElements,
) {
  const { scene, session } = store.get()
  const found = findBox(scene, id)
  if (!found || !session.geometry) return
  const { geometry } = session
  const pinned = isPinned(found.box, found.parent)
  let latest = scene

  // The handles are drawn again while the box changes, so the frame holds the pointer instead.
  frame.setPointerCapture(event.pointerId)
  changeSession({ gesture: handle })
  trackPointer(
    event,
    scroller,
    (move) => {
      const by = distanceOf(move, pinned)
      latest = resizeBox(scene, id, handle, by, geometry, !move.shiftKey)
      probe(latest)
    },
    () => {
      changeSession({ gesture: null })
      commit(latest)
    },
  )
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
