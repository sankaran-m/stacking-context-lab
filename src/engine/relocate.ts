import { appendChild, removeBox } from './arrange.ts'
import {
  findBox,
  plainParent,
  sizeLimits,
  type ChildBox,
  type ParentBox,
  type Scene,
} from './scene.ts'

/** A place in the layer list, next to or inside another box. */
export interface Place {
  side: 'before' | 'after' | 'inside'
  /** null is the Stage. Its only side is "inside", which is after its last box. */
  target: string | null
}

/**
 * The place where a box would land when it is held over another row, or null if it cannot go
 * there. `height` goes from 0 at the top of the row to 1 at the bottom.
 */
export function findPlace(
  scene: Scene,
  id: string,
  target: string | null,
  height: number,
): Place | null {
  if (target === null) return { side: 'inside', target }
  const box = findBox(scene, id)?.box
  const goal = findBox(scene, target)
  if (!box || !goal || target === id) return null
  const side = height < 0.5 ? 'before' : 'after'
  if (hasChildren(box)) return goal.parent ? null : { side, target }
  const isMiddle = height >= 0.25 && height <= 0.75
  return { side: isMiddle && !goal.parent ? 'inside' : side, target }
}

export function hasChildren(box: ChildBox | ParentBox) {
  return 'children' in box && box.children.length > 0
}

/** Moves a box to another place in the layer list, where it may become a child or stop being one. */
export function relocate(
  scene: Scene,
  id: string,
  { side, target }: Place,
): Scene {
  const box = findBox(scene, id)?.box
  if (!box) return scene
  const rest = removeBox(scene, id)
  if (target === null) {
    return { ...rest, boxes: [...rest.boxes, asParent(box)] }
  }
  if (side === 'inside') return appendChild(rest, target, asChild(box))
  const beside = <Box extends ChildBox>(list: Box[], moved: Box) =>
    list.flatMap((item) => {
      if (item.id !== target) return [item]
      return side === 'before' ? [moved, item] : [item, moved]
    })
  const parent = findBox(rest, target)?.parent
  if (!parent) return { ...rest, boxes: beside(rest.boxes, asParent(box)) }
  return {
    ...rest,
    boxes: rest.boxes.map((item) =>
      item === parent
        ? { ...parent, children: beside(parent.children, asChild(box)) }
        : item,
    ),
  }
}

/** A child has no options and no children of its own, so those settings are left behind. */
function asChild(box: ChildBox | ParentBox): ChildBox {
  const { width, height } = sizeLimits.child
  return {
    id: box.id,
    name: box.name,
    color: box.color,
    position: box.position,
    zIndex: box.zIndex,
    x: box.x,
    y: box.y,
    width: keepWithin(box.width, width),
    height: keepWithin(box.height, height),
    stickyTop: box.stickyTop,
    topLayer: box.topLayer,
  }
}

function asParent(box: ChildBox | ParentBox): ParentBox {
  if ('children' in box) return box
  const { width, height } = sizeLimits.parent
  return {
    ...box,
    ...plainParent,
    width: keepWithin(box.width, width),
    height: keepWithin(box.height, height),
    solid: true,
    // It counted from the old parent.
    positionBefore: undefined,
    portal: undefined,
  }
}

function keepWithin(value: number, [least, most]: readonly [number, number]) {
  return Math.max(least, Math.min(most, value))
}
