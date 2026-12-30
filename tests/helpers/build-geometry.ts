import type { Edges, Geometry } from '../../src/engine/geometry.ts'
import type { Scene } from '../../src/engine/scene.ts'

type Corners = [left: number, top: number, right: number, bottom: number]

/** Positions for tests, on a canvas of 1600 × 1500 with a frame of 880 × 792 over its corner. */
export function geometry(boxes: Record<string, Corners>): Geometry {
  return {
    boxes: Object.fromEntries(
      Object.entries(boxes).map(([id, corners]) => [id, edges(corners)]),
    ),
    canvas: edges([0, 0, 1600, 1500]),
    frame: edges([0, 0, 880, 792]),
  }
}

/** Puts every box of a scene in the same place, so that all of them overlap. */
export function overlapping({ boxes }: Scene): Geometry {
  const ids = boxes.flatMap(({ id, children }) => [
    id,
    ...children.map((child) => child.id),
  ])
  return geometry(Object.fromEntries(ids.map((id) => [id, [0, 0, 200, 200]])))
}

export function edges([left, top, right, bottom]: Corners): Edges {
  return { left, top, right, bottom }
}
