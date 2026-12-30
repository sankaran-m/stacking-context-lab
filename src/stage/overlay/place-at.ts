import type { Edges } from '../../engine/geometry.ts'
import { sizeOf } from '../../engine/resize.ts'

/** The style that puts something at these edges, inside an Overlay. */
export const placeAt = (edges: Edges) => ({
  left: edges.left,
  top: edges.top,
  ...sizeOf(edges),
})
