import { visibleBoxes } from '../engine/clipping.ts'
import type { Edges } from '../engine/geometry.ts'
import { store } from '../state/store.ts'

/** The middle of the area two boxes share, unless it is too small or cannot be seen. */
function sharedPoint(a: Edges, b: Edges, frame: Edges) {
  const left = Math.max(a.left, b.left)
  const right = Math.min(a.right, b.right)
  const top = Math.max(a.top, b.top)
  const bottom = Math.min(a.bottom, b.bottom)
  // Rounded corners could leave a small area empty.
  if (right - left < 14 || bottom - top < 14) return null
  const point = { x: (left + right) / 2, y: (top + bottom) / 2 }
  const isVisible =
    point.x > frame.left &&
    point.y > frame.top &&
    point.x < frame.right &&
    point.y < frame.bottom
  return isVisible ? point : null
}

/**
 * Asks the browser which of two boxes it draws in front, where they overlap. The answer lists both
 * ids, the front one first, or is null if they share no area that can be seen. `page` can be a
 * copy of the Stage in another document.
 */
export function findFront(
  a: string,
  b: string,
  page = document,
): string[] | null {
  const { scene, session } = store.get()
  const { frame } = session.geometry!
  const boxes = visibleBoxes(scene, session.geometry!.boxes)
  const point = sharedPoint(boxes[a]!, boxes[b]!, frame)
  if (!point) return null
  const canvas = page.querySelector<HTMLElement>('[data-part="canvas"]')!
  const origin = canvas.getBoundingClientRect()
  const scale = origin.width / canvas.offsetWidth || 1
  return page
    .elementsFromPoint(
      origin.left + point.x * scale,
      origin.top + point.y * scale,
    )
    .map((element) => element.getAttribute('data-box'))
    .filter((id) => id !== null)
    .filter((id) => id === a || id === b)
}
