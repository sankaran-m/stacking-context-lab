import type { Layer } from '../../engine/layers.ts'

/** What a key does in the layer tree. null is the row of the Stage. */
export type TreeStep =
  { select: string | null } | { fold: string; isFolded: boolean }

export function stepInTree(
  layers: Layer[],
  at: string | null,
  key: string,
): TreeStep | null {
  const rows = [null, ...layers.map(({ id }) => id)]
  const place = rows.indexOf(at)
  const go = (to: number): TreeStep => ({
    select: rows[Math.max(0, Math.min(rows.length - 1, to))] ?? null,
  })
  const layer = layers.find(({ id }) => id === at)
  const canOpen = layer?.hasChildren === true && layer.isFolded
  const canFold = layer?.hasChildren === true && !layer.isFolded

  if (key === 'ArrowUp') return go(place - 1)
  if (key === 'ArrowDown') return go(place + 1)
  if (key === 'Home') return go(0)
  if (key === 'End') return go(rows.length - 1)
  if (key === 'ArrowRight') {
    if (canOpen) return { fold: layer.id, isFolded: false }
    // The first child is in the next row.
    return canFold || at === null ? go(place + 1) : null
  }
  if (key === 'ArrowLeft') {
    if (canFold) return { fold: layer.id, isFolded: true }
    return layer ? { select: layer.parent?.id ?? null } : null
  }
  return null
}
