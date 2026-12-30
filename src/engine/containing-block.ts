import { isPortaled, type ChildBox, type ParentBox } from './scene.ts'

/**
 * What a box's offsets are measured from: its place in normal flow, its parent, the Stage
 * canvas, which scrolls, or the Stage frame, which stands for the viewport.
 */
export type Anchor = 'flow' | 'parent' | 'canvas' | 'frame'

/** Of the options, only transform and filter make fixed children move with their parent. */
export function anchorsFixedChildren({ options }: ParentBox) {
  return options.transform || options.filter
}

export function findAnchor(box: ChildBox, parent: ParentBox | null): Anchor {
  if (box.topLayer) return 'frame'
  const container = isPortaled(box) ? null : parent
  if (box.position === 'fixed') {
    return container && anchorsFixedChildren(container) ? 'parent' : 'frame'
  }
  if (box.position === 'absolute') {
    const isAnchor =
      container &&
      (container.position !== 'static' || anchorsFixedChildren(container))
    return isAnchor ? 'parent' : 'canvas'
  }
  return 'flow'
}

/** Whether a child stays with its parent, so the parent has to be large enough for it. */
export function isContained(child: ChildBox, parent: ParentBox) {
  if (isPortaled(child)) return false
  const anchor = findAnchor(child, parent)
  return anchor === 'parent' || anchor === 'flow'
}

/** Whether a box holds still while the Stage scrolls. */
export function isPinned(box: ChildBox, parent: ParentBox | null): boolean {
  const anchor = findAnchor(box, parent)
  if (anchor === 'frame') return true
  if (anchor === 'canvas') return false
  return !isPortaled(box) && parent !== null && isPinned(parent, null)
}
