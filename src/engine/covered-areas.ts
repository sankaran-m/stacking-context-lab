import { isPinned } from './containing-block.ts'
import { edgesOf, type Edges, type Geometry } from './geometry.ts'
import { intersect } from './overlaps.ts'
import type { StackedBox } from './paint-order.ts'
import { findBox, type Scene } from './scene.ts'

/** A part of the selected box that another box covers, for hatching. */
export interface CoveredArea {
  /** The box that covers it. */
  id: string
  area: Edges
  /** Whether each box holds still while the Stage scrolls. If only one does, the area changes. */
  isCoveringPinned: boolean
  isSelectedPinned: boolean
}

export function findCoveredAreas(
  scene: Scene,
  selected: StackedBox,
  covering: StackedBox[],
  { boxes: edges }: Geometry,
): CoveredArea[] {
  const own = edgesOf(edges, selected.box.id)
  const areaOf = ({ box }: StackedBox) => intersect(own, edgesOf(edges, box.id))
  const isPinnedBox = ({ box }: StackedBox) => {
    const found = findBox(scene, box.id)
    return found !== undefined && isPinned(found.box, found.parent)
  }

  // A child covers nothing more than its parent does, unless it sticks out.
  const isPartOfParent = (other: StackedBox) =>
    other.parent !== null &&
    covering.includes(other.parent) &&
    contains(areaOf(other.parent), areaOf(other))

  return covering
    .filter((other) => !isPartOfParent(other))
    .map((other) => ({
      id: other.box.id,
      area: areaOf(other),
      isCoveringPinned: isPinnedBox(other),
      isSelectedPinned: isPinnedBox(selected),
    }))
}

function contains(outer: Edges, inner: Edges) {
  return (
    outer.left <= inner.left &&
    outer.top <= inner.top &&
    outer.right >= inner.right &&
    outer.bottom >= inner.bottom
  )
}
