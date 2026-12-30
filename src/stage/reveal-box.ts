import { isContained, isPinned } from '../engine/containing-block.ts'
import { edgesOf, type Edges } from '../engine/geometry.ts'
import { findBox } from '../engine/scene.ts'
import { bringBack } from '../state/commands.ts'
import { store } from '../state/store.ts'
import { showMessage } from '../ui/Messages/message-manager.ts'

/** The room left above and beside a box that the Stage scrolls to. */
const room = 40

/** Scrolls the Stage to a box, or offers to bring back a box that scrolling cannot reach. */
export function revealBox(id: string) {
  const { scene, session } = store.get()
  const found = findBox(scene, id)
  if (!found || !session.geometry) return
  const { box, parent } = found
  const { boxes, frame } = session.geometry
  if (isPinned(box, parent)) {
    // A contained child comes back together with its parent.
    const held = parent && isContained(box, parent) ? parent : box
    if (overlaps(edgesOf(boxes, held.id), frame)) return
    showMessage(
      { key: 'message.outOfView', values: { name: held.name } },
      { label: 'message.bringBack', run: () => bringBack(held.id) },
    )
    return
  }
  const { left, top, right, bottom } = edgesOf(boxes, id)
  const isBeside = left < frame.left || right > frame.right
  const isAboveOrBelow = top < frame.top || bottom > frame.bottom
  document.querySelector('[data-part="scroller"]')?.scrollTo({
    left: isBeside ? left - room : frame.left,
    top: isAboveOrBelow ? top - room : frame.top,
    behavior: 'instant',
  })
}

const overlaps = (a: Edges, b: Edges) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
