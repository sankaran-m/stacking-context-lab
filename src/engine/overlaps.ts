import { edgesOf, type Edges, type Geometry } from './geometry.ts'
import { comparePaint, type StackedBox } from './paint-order.ts'

export interface Overlaps {
  /** The boxes in front of the selected one, in DOM order. */
  covering: StackedBox[]
  /** The boxes behind it, in DOM order. */
  covered: StackedBox[]
}

/** Finds what overlaps a box. A child that simply rests on its parent does not count. */
export function findOverlaps(
  boxes: StackedBox[],
  selected: StackedBox,
  { boxes: edges }: Geometry,
): Overlaps {
  const own = edgesOf(edges, selected.box.id)
  const overlapping = boxes.filter(
    (other) =>
      other !== selected &&
      hasArea(intersect(own, edgesOf(edges, other.box.id))),
  )
  const isInFront = (a: StackedBox, b: StackedBox) => comparePaint(a, b) > 0
  return {
    covering: overlapping.filter(
      (other) => isInFront(other, selected) && other.parent !== selected,
    ),
    covered: overlapping.filter(
      (other) => isInFront(selected, other) && selected.parent !== other,
    ),
  }
}

/** The area two boxes share. Its edges are the wrong way round if they share none. */
export function intersect(a: Edges, b: Edges): Edges {
  return {
    left: Math.max(a.left, b.left),
    top: Math.max(a.top, b.top),
    right: Math.min(a.right, b.right),
    bottom: Math.min(a.bottom, b.bottom),
  }
}

/** Boxes that only touch may share up to a pixel, because of rounding. */
export function hasArea({ left, top, right, bottom }: Edges) {
  return right - left > 1 && bottom - top > 1
}
