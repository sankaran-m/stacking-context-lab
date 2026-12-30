import { assertDefined } from './assert-defined.ts'
import { findAnchor } from './containing-block.ts'
import type { Edges, Vector } from './geometry.ts'
import {
  boxColors,
  type BoxColor,
  type ChildBox,
  type ParentBox,
  type Scene,
} from './scene.ts'

/**
 * A new box and how far to move it from where it is drawn first. Moving it afterwards applies
 * the same limits as dragging, so no new box can start outside the Stage.
 */
export interface NewBox<Box extends ChildBox> {
  box: Box
  offset: Vector
}

interface Label {
  id: string
  name: string
}

/** A box for the visible part of the Stage. Each one is a step away from the last. */
export function newBox(
  { boxes }: Scene,
  visible: Pick<Edges, 'left' | 'top'>,
  label: Label,
): NewBox<ParentBox> {
  const step = boxes.length % 6
  return {
    box: {
      ...label,
      color: colorAt(boxes.length + 1),
      position: 'absolute',
      zIndex: 1,
      x: Math.round(visible.left),
      y: Math.round(visible.top),
      width: 200,
      height: 200,
      stickyTop: 0,
      options: {
        isolation: false,
        opacity: false,
        transform: false,
        filter: false,
      },
      display: 'block',
      extraLeft: 0,
      extraTop: 0,
      children: [],
    },
    offset: { x: 80 + 44 * step, y: 60 + 36 * step },
  }
}

/** A child is absolute, unless its parent cannot hold an absolute child in place. */
export function newChild(parent: ParentBox, label: Label): NewBox<ChildBox> {
  const count = parent.children.length
  const box: ChildBox = {
    ...label,
    color: colorAt(boxColors.indexOf(parent.color) + 2 + count),
    position: 'absolute',
    zIndex: 1,
    x: 0,
    y: 0,
    width: 112,
    height: 112,
    stickyTop: 0,
  }
  if (findAnchor(box, parent) !== 'parent') {
    return { box: { ...box, position: 'relative' }, offset: { x: 0, y: 0 } }
  }
  return { box, offset: { x: 16 + 36 * count, y: 48 + 32 * count } }
}

/** Colors start again after the last one. */
function colorAt(place: number): BoxColor {
  return assertDefined(boxColors[place % boxColors.length], 'color')
}

/** The first of the names for 1, 2, 3 and so on that no box in the scene has. */
export function firstFreeName(scene: Scene, nameOf: (place: number) => string) {
  const taken = new Set(
    scene.boxes.flatMap(({ name, children }) => [
      name,
      ...children.map((child) => child.name),
    ]),
  )
  // One of these is free, because there is one more of them than there are names.
  let place = 1
  while (place <= taken.size && taken.has(nameOf(place))) place++
  return nameOf(place)
}
