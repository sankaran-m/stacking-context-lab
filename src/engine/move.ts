import { edgesOf, type Geometry, type Vector } from './geometry.ts'
import { findLimits, placeBox } from './limits.ts'
import { findBox, type Scene } from './scene.ts'

/**
 * Moves a box as far as its limits allow. During a drag, pass the scene and geometry from the
 * start of the drag every time, so that dragging back undoes it exactly.
 */
export function moveBox(
  scene: Scene,
  id: string,
  by: Vector,
  geometry: Geometry,
): Scene {
  const found = findBox(scene, id)
  if (!found || found.box.position === 'static') return scene
  const { left, top, right, bottom } = edgesOf(geometry.boxes, id)
  const limits = findLimits(found, geometry)
  const x = keepWithin(by.x, limits.left - left, limits.right - right)
  const y = keepWithin(by.y, limits.top - top, limits.bottom - bottom)
  if (x === 0 && y === 0) return scene
  return placeBox(
    scene,
    id,
    { x: found.box.x + x, y: found.box.y + y },
    { left: left + x, top: top + y, right: right + x, bottom: bottom + y },
    geometry,
  )
}

/** Moves a box that holds still fully into the visible part of the Stage, or as far as it fits. */
export function moveIntoFrame(scene: Scene, id: string, geometry: Geometry) {
  const { left, top, right, bottom } = edgesOf(geometry.boxes, id)
  const { frame } = geometry
  const by = {
    x: Math.max(frame.left - left, Math.min(0, frame.right - right)),
    y: Math.max(frame.top - top, Math.min(0, frame.bottom - bottom)),
  }
  return moveBox(scene, id, by, geometry)
}

/** A box that is already past a limit may stay there, but not go further. */
function keepWithin(distance: number, low: number, high: number) {
  return Math.round(
    Math.max(Math.min(low, 0), Math.min(Math.max(high, 0), distance)),
  )
}
