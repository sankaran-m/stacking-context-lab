import { isContained, isPinned } from './containing-block.ts'
import { edgesOf, type Edges, type Geometry } from './geometry.ts'
import { canExtend, childRoom, makeRoom } from './growth.ts'
import {
  changeBox,
  findBox,
  type ChildBox,
  type FoundBox,
  type Scene,
} from './scene.ts'

/** How far the edges of a box may go, so that it and its parent stay on the Stage. */
export function findLimits(
  { box, parent }: FoundBox,
  { boxes, canvas, frame }: Geometry,
): Edges {
  const area = isPinned(box, parent) ? frame : canvas
  if (!parent || !isContained(box, parent)) return area
  const isOpen = canExtend(parent) || parent.clip
  const start = isOpen ? area : edgesOf(boxes, parent.id)
  return {
    left: start.left + childRoom.left,
    top: start.top + childRoom.top,
    right: area.right - childRoom.right,
    bottom: area.bottom - childRoom.bottom,
  }
}

/** Changes a box, and makes room in its parent for its new edges. */
export function placeBox(
  scene: Scene,
  id: string,
  change: Partial<ChildBox>,
  edges: Edges,
  geometry: Geometry,
): Scene {
  const changed = changeBox(scene, id, change)
  const found = findBox(changed, id)
  if (!found?.parent || !isContained(found.box, found.parent)) return changed
  const { parent } = found
  const extended = makeRoom(parent, edgesOf(geometry.boxes, parent.id), edges)
  return {
    ...changed,
    boxes: changed.boxes.map((box) => (box === parent ? extended : box)),
  }
}
