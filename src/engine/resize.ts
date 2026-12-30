import { edgesOf, type Edges, type Geometry, type Vector } from './geometry.ts'
import { neededSize } from './growth.ts'
import { findLimits, placeBox } from './limits.ts'
import { findBox, sizeLimits, type ChildBox, type Scene } from './scene.ts'

export const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const
export type Handle = (typeof handles)[number]

/** Sizes snap to this step, and an edge snaps to the length of the other side within it. */
const step = 10
const shortestEdgeWithHandle = 64

/** Left and top cannot be pulled where the page decides the position of the box. */
export function findHandles({ position }: ChildBox, edges: Edges): Handle[] {
  const { width, height } = sizeOf(edges)
  const staysPut = position === 'static' || position === 'sticky'
  return handles.filter((handle) => {
    if (staysPut && /[nw]/.test(handle)) return false
    if (handle === 'n' || handle === 's') return width >= shortestEdgeWithHandle
    if (handle === 'e' || handle === 'w')
      return height >= shortestEdgeWithHandle
    return true
  })
}

export function sizeOf({ left, top, right, bottom }: Edges) {
  return { width: right - left, height: bottom - top }
}

/** Pulls a handle. Like `moveBox`, it works from the start of the gesture. */
export function resizeBox(
  scene: Scene,
  id: string,
  handle: Handle,
  by: Vector,
  geometry: Geometry,
  keepProportions = true,
): Scene {
  const found = findBox(scene, id)
  if (!found || (by.x === 0 && by.y === 0)) return scene
  const { box } = found
  const edges = edgesOf(geometry.boxes, id)
  const start = sizeOf(edges)
  const pullsLeft = handle.includes('w')
  const pullsTop = handle.includes('n')
  const pulled = {
    width: start.width + (pullsLeft ? -by.x : by.x),
    height: start.height + (pullsTop ? -by.y : by.y),
  }

  const isParent = 'children' in box
  const allowed = isParent ? sizeLimits.parent : sizeLimits.child
  // A parent is stored without the room it added on the left and top.
  const extra = isParent
    ? { width: box.extraLeft, height: box.extraTop }
    : { width: 0, height: 0 }
  const needed = isParent
    ? neededSize(box, geometry.boxes)
    : { width: 0, height: 0 }
  const limits = findLimits(found, geometry)
  const space = {
    width: pullsLeft ? edges.right - limits.left : limits.right - edges.left,
    height: pullsTop ? edges.bottom - limits.top : limits.bottom - edges.top,
  }
  const range = (side: 'width' | 'height'): Range => {
    const [least, most] = allowed[side]
    return {
      min: Math.min(start[side], Math.max(least + extra[side], needed[side])),
      max: Math.max(start[side], Math.min(most + extra[side], space[side])),
    }
  }
  const ranges = { width: range('width'), height: range('height') }

  let { width, height } = start
  if (handle.length === 2 && keepProportions) {
    const scale = findScale(start, pulled, ranges)
    width = Math.round(start.width * scale)
    height = Math.round(start.height * scale)
  } else if (handle.length === 2) {
    width = clamp(snap(pulled.width), ranges.width)
    height = clamp(snap(pulled.height), ranges.height)
  } else if (handle === 'e' || handle === 'w') {
    width = clamp(snap(pulled.width, height), ranges.width)
  } else {
    height = clamp(snap(pulled.height, width), ranges.height)
  }

  const left = pullsLeft ? edges.right - width : edges.left
  const top = pullsTop ? edges.bottom - height : edges.top
  return placeBox(
    scene,
    id,
    {
      x: box.x + left - edges.left,
      y: box.y + top - edges.top,
      width: width - extra.width,
      height: height - extra.height,
    },
    { left, top, right: left + width, bottom: top + height },
    geometry,
  )
}

interface Range {
  min: number
  max: number
}
interface Size {
  width: number
  height: number
}

function clamp(value: number, { min, max }: Range) {
  return Math.max(min, Math.min(max, value))
}

function snap(length: number, otherSide?: number) {
  if (otherSide !== undefined && Math.abs(length - otherSide) <= step) {
    return otherSide
  }
  return Math.round(length / step) * step
}

/** One scale for both sides, from the side that was pulled the furthest outward. */
function findScale(
  start: Size,
  pulled: Size,
  { width, height }: { width: Range; height: Range },
) {
  const scale = Math.max(
    pulled.width / start.width,
    pulled.height / start.height,
  )
  return clamp(snap(start.width * scale) / start.width, {
    min: Math.max(width.min / start.width, height.min / start.height),
    max: Math.min(width.max / start.width, height.max / start.height),
  })
}
