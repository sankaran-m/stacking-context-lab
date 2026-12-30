import type { Edges, Geometry } from '../../src/engine/geometry.ts'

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

export function edges([left, top, right, bottom]: Corners): Edges {
  return { left, top, right, bottom }
}
