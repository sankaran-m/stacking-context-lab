import { findAnchor, isContained } from './containing-block.ts'
import { edgesOf, type Edges, type Geometry } from './geometry.ts'
import type { ParentBox, Scene } from './scene.ts'

/** The least room between a contained child and the edges of its parent. */
export const childRoom = { left: 8, top: 8, right: 14, bottom: 14 }

/** Only these parents can move their left and top edges outward. */
export function canExtend({ position }: ParentBox) {
  return position !== 'static' && position !== 'sticky'
}

/** The size a parent needs to keep every contained child inside its right and bottom edges. */
export function neededSize(parent: ParentBox, boxes: Geometry['boxes']) {
  const { left, top } = edgesOf(boxes, parent.id)
  const children = containedEdges(parent, boxes)
  return {
    width: Math.max(
      0,
      ...children.map(({ right }) => right - left + childRoom.right),
    ),
    height: Math.max(
      0,
      ...children.map(({ bottom }) => bottom - top + childRoom.bottom),
    ),
  }
}

/** Extends a parent to the left and top, just enough for a child with these edges. */
export function makeRoom(
  parent: ParentBox,
  own: Edges,
  child: Pick<Edges, 'left' | 'top'>,
) {
  if (!canExtend(parent) || parent.clip) return parent
  return extend(
    parent,
    Math.max(0, own.left + childRoom.left - child.left),
    Math.max(0, own.top + childRoom.top - child.top),
  )
}

/** Extends a parent to the left and top for all children it contains. */
export function makeRoomForAll(parent: ParentBox, boxes: Geometry['boxes']) {
  const own = edgesOf(boxes, parent.id)
  const children = containedEdges(parent, boxes)
  return makeRoom(parent, own, {
    left: Math.min(...children.map(({ left }) => left)),
    top: Math.min(...children.map(({ top }) => top)),
  })
}

/** Takes back the room on the left and top that no child needs any more. */
export function giveBackRoom(scene: Scene, boxes: Geometry['boxes']): Scene {
  let changed = false
  const parents = scene.boxes.map((parent) => {
    if (!canExtend(parent)) return parent
    const own = edgesOf(boxes, parent.id)
    const children = containedEdges(parent, boxes)
    const spareLeft = spare(
      parent.extraLeft,
      children.map(({ left }) => left - own.left - childRoom.left),
    )
    const spareTop = spare(
      parent.extraTop,
      children.map(({ top }) => top - own.top - childRoom.top),
    )
    if (spareLeft === 0 && spareTop === 0) return parent
    changed = true
    return extend(parent, -spareLeft, -spareTop)
  })
  return changed ? { ...scene, boxes: parents } : scene
}

/** The children a parent has to be large enough for. One that cuts them off can have any size. */
function containedEdges(parent: ParentBox, boxes: Geometry['boxes']) {
  if (parent.clip) return []
  return parent.children
    .filter((child) => isContained(child, parent))
    .map((child) => edgesOf(boxes, child.id))
}

function spare(extra: number, unused: number[]) {
  return Math.max(0, Math.floor(Math.min(extra, ...unused)))
}

/**
 * Moves the left and top edges of a parent outward, or inward for negative values. Everything
 * inside stays in place on screen: offsets from the parent change by the same amount, and
 * padding moves the children in normal flow.
 */
function extend(parent: ParentBox, left: number, top: number): ParentBox {
  if (left === 0 && top === 0) return parent
  return {
    ...parent,
    x: parent.x - left,
    y: parent.y - top,
    extraLeft: parent.extraLeft + left,
    extraTop: parent.extraTop + top,
    children: parent.children.map((child) =>
      findAnchor(child, parent) === 'parent'
        ? { ...child, x: child.x + left, y: child.y + top }
        : child,
    ),
  }
}
