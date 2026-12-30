/** Edges in pixels from the top left corner of the Stage canvas. */
export interface Edges {
  left: number
  top: number
  right: number
  bottom: number
}

/** Where the browser put everything, at the current scroll position. */
export interface Geometry {
  boxes: Record<string, Edges>
  canvas: Edges
  /** The visible part of the canvas. */
  frame: Edges
}

/** A distance in pixels, to the right and down. */
export interface Vector {
  x: number
  y: number
}
