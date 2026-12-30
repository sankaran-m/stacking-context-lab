const edges = ['left', 'top', 'right', 'bottom'] as const

/**
 * Compares the rectangles of two elements by their values. A `DOMRect` keeps
 * its values in getters, which `toEqual` skips, so any two would be equal.
 */
export function compareRects(a: unknown, b: unknown) {
  if (!(a instanceof DOMRectReadOnly && b instanceof DOMRectReadOnly)) {
    return undefined
  }
  return edges.every((edge) => a[edge] === b[edge])
}
