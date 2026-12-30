import { assertDefined } from '../engine/assert-defined.ts'
import { parentPadding } from '../engine/box-style.ts'
import { findAnchor } from '../engine/containing-block.ts'
import type { Edges, Geometry } from '../engine/geometry.ts'
import { neededSize } from '../engine/growth.ts'
import type { ParentBox, Scene } from '../engine/scene.ts'

/** The visible part of the Stage, the part that scrolls, and the page inside it. */
export interface StageElements {
  frame: HTMLElement
  scroller: HTMLElement
  canvas: HTMLElement
}

/**
 * Sizes every parent around its children and reads where the browser put everything. Nothing
 * else writes the size of a parent. The browser is the only source of positions.
 */
export function layOutStage(scene: Scene, stage: StageElements): Geometry {
  const elements = findBoxElements(stage)
  const parents = scene.boxes.map((parent) => {
    const element = elementOf(elements, parent.id)
    const unfinished = stopGrowth(element)
    const width = parent.width + parent.extraLeft
    const height = parent.height + parent.extraTop
    setSize(element, width, height)
    return { parent, element, unfinished, width, height }
  })

  let geometry = readGeometry(elements, stage)
  let hasGrown = false
  const grown = parents.map((entry) => {
    const needed = neededSize(entry.parent, geometry.boxes)
    const width = Math.max(entry.width, needed.width)
    const height = Math.max(entry.height, needed.height)
    if (width > entry.width || height > entry.height) {
      setSize(entry.element, width, height)
      hasGrown = true
    }
    const room = {
      left: entry.parent.extraLeft,
      top: entry.parent.extraTop,
      right: width - entry.width,
      bottom: height - entry.height,
    }
    return { ...entry, width, height, room }
  })
  if (hasGrown) geometry = readGeometry(elements, stage)

  for (const entry of grown) animateGrowth(entry, elements)
  return geometry
}

/** Reads positions again after scrolling, as if every parent had finished growing. */
export function measureStage(stage: StageElements): Geometry {
  const running = stage.frame
    .getAnimations({ subtree: true })
    .filter(({ id }) => id === growthId)
    .map((animation) => ({ animation, time: animation.currentTime }))
  for (const { animation } of running) animation.currentTime = duration
  const geometry = readGeometry(findBoxElements(stage), stage)
  for (const { animation, time } of running) animation.currentTime = time
  return geometry
}

function findBoxElements({ frame }: StageElements) {
  const elements = new Map<string, HTMLElement>()
  for (const element of frame.querySelectorAll<HTMLElement>('[data-box]')) {
    if (element.dataset.box) elements.set(element.dataset.box, element)
  }
  return elements
}

function elementOf(elements: Map<string, HTMLElement>, id: string) {
  return assertDefined(elements.get(id), `element of box ${id}`)
}

function setSize(element: HTMLElement, width: number, height: number) {
  element.style.width = `${width}px`
  element.style.height = `${height}px`
}

function readGeometry(
  elements: Map<string, HTMLElement>,
  { scroller, canvas }: StageElements,
): Geometry {
  const origin = canvas.getBoundingClientRect()
  const read = (element: Element): Edges => {
    const rect = element.getBoundingClientRect()
    return {
      left: rect.left - origin.left,
      top: rect.top - origin.top,
      right: rect.right - origin.left,
      bottom: rect.bottom - origin.top,
    }
  }
  const boxes: Geometry['boxes'] = {}
  for (const [id, element] of elements) boxes[id] = read(element)
  const { left, top } = read(scroller)
  return {
    boxes,
    canvas: read(canvas),
    // Without the scrollbars, which hide part of the frame on some systems.
    frame: {
      left,
      top,
      right: left + scroller.clientWidth,
      bottom: top + scroller.clientHeight,
    },
  }
}

const growthId = 'growth'
const duration = 200

interface Growth {
  /** The stored size and the room added on each side when it was last drawn. */
  width: number
  height: number
  room: Edges
  /** How far each edge had to travel, and the animations that show it. */
  distance: Edges
  animations: Animation[]
}

const none: Edges = { left: 0, top: 0, right: 0, bottom: 0 }
const drawn = new WeakMap<Element, Growth>()

/** Stops an animation, and returns how far each edge still had to go. */
function stopGrowth(element: HTMLElement): Edges {
  const { distance = none, animations = [] } = drawn.get(element) ?? {}
  const progress = animations[0]?.effect?.getComputedTiming().progress ?? 1
  for (const animation of animations) animation.cancel()
  return mapEdges((side) => distance[side] * (1 - progress))
}

/**
 * Shows added or removed room as a movement of the edges. Children do not move on screen, so
 * the padding and their offsets change together with the edges.
 */
function animateGrowth(
  entry: {
    parent: ParentBox
    element: HTMLElement
    unfinished: Edges
    width: number
    height: number
    room: Edges
  },
  elements: Map<string, HTMLElement>,
) {
  const { parent, element, unfinished, width, height, room } = entry
  const before = drawn.get(element)
  // A parent follows the pointer when its own size changes.
  const canAnimate =
    before?.width === parent.width &&
    before.height === parent.height &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  const distance = canAnimate
    ? mapEdges((side) => before.room[side] - room[side] + unfinished[side])
    : none
  const { left, top, right, bottom } = distance
  const hasDistance = [left, top, right, bottom].some((d) => Math.abs(d) >= 1)

  // The browser fills in the end of the animation from the styles that are already set.
  const animate = (target: HTMLElement, from: Record<string, number>) =>
    target.animate(
      [
        Object.fromEntries(
          Object.entries(from).map(([property, value]) => [
            property,
            `${value}px`,
          ]),
        ),
        {},
      ],
      { id: growthId, duration, easing: 'ease-out' },
    )
  const animations = hasDistance
    ? [
        animate(element, {
          width: width + left + right,
          height: height + top + bottom,
          ...((left || top) && {
            left: parent.x - left,
            top: parent.y - top,
            paddingLeft: parentPadding.left + room.left + left,
            paddingTop: parentPadding.top + room.top + top,
          }),
        }),
        ...parent.children
          .filter(
            (child) => (left || top) && findAnchor(child, parent) === 'parent',
          )
          .map((child) =>
            animate(elementOf(elements, child.id), {
              left: child.x + left,
              top: child.y + top,
            }),
          ),
      ]
    : []
  drawn.set(element, {
    width: parent.width,
    height: parent.height,
    room,
    distance: hasDistance ? distance : none,
    animations,
  })
}

function mapEdges(read: (side: keyof Edges) => number): Edges {
  return {
    left: read('left'),
    top: read('top'),
    right: read('right'),
    bottom: read('bottom'),
  }
}
