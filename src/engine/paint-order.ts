import {
  isPortaled,
  optionCss,
  options,
  type ChildBox,
  type ParentBox,
  type Scene,
} from './scene.ts'

/** Normal flow paints above negative levels and below level 0. */
export const normalFlow = -0.5

/** The top layer is in front of every z-index, however high. */
export const topLevel = Infinity

export interface StackedBox {
  box: ChildBox | ParentBox
  parent: StackedBox | null
  /** Place in the DOM. */
  order: number
  /** Whether the browser uses this box's z-index at all. */
  zIndexApplies: boolean
  /** The CSS that makes this box a stacking context. Empty if it is not one. */
  reasons: string[]
  createsContext: boolean
  /** Level inside the stacking context it belongs to, `normalFlow` or `topLevel`. */
  level: number
  /** The boxes that compete on this box's behalf, outermost first and ending with itself. */
  path: StackedBox[]
}

/** Works out how every box takes part in stacking, in rendered DOM order. */
export function stackBoxes(scene: Scene): StackedBox[] {
  const stacked: StackedBox[] = []
  const portaled: { box: ChildBox; parent: StackedBox }[] = []

  function add(box: ChildBox | ParentBox, parent: StackedBox | null) {
    const escaped = isPortaled(box)
    const container =
      !escaped && parent && 'display' in parent.box
        ? parent.box.display
        : scene.display
    const zIndexApplies =
      !box.topLayer && (box.position !== 'static' || container === 'flex')
    const zIndex = zIndexApplies ? box.zIndex : null

    const reasons: string[] = []
    if (box.topLayer) {
      reasons.push(box.topLayer)
    } else if (box.position === 'fixed' || box.position === 'sticky') {
      reasons.push(`position: ${box.position}`)
    } else if (zIndex !== null) reasons.push(`z-index: ${zIndex}`)
    if ('options' in box) {
      for (const option of options) {
        if (box.options[option]) reasons.push(optionCss[option])
      }
    }

    const createsContext = reasons.length > 0
    const inFlow = box.position === 'static' && !createsContext
    const result: StackedBox = {
      box,
      parent,
      order: stacked.length,
      zIndexApplies,
      reasons,
      createsContext,
      level: box.topLayer ? topLevel : inFlow ? normalFlow : (zIndex ?? 0),
      path: [],
    }

    // The parent stands in for a child when it is a stacking context, or when it is
    // positioned and the child is plain content that paints as part of it. A child in the top
    // layer or rendered via a portal has left its parent.
    const parentStandsIn =
      parent &&
      !box.topLayer &&
      !escaped &&
      (parent.createsContext || (inFlow && parent.level !== normalFlow))
    result.path = parentStandsIn ? [...parent.path, result] : [result]

    stacked.push(result)
    return result
  }

  for (const box of scene.boxes) {
    const parent = add(box, null)
    for (const child of box.children) {
      if (isPortaled(child)) portaled.push({ box: child, parent })
      else add(child, parent)
    }
  }
  // Portaled children render at the end of the Stage canvas, after all top-level boxes.
  for (const entry of portaled) add(entry.box, entry.parent)
  return stacked
}

export interface Comparison {
  /** The boxes that are really compared. Undefined when one box contains the other. */
  a: StackedBox | undefined
  b: StackedBox | undefined
  /** The stacking context they are compared in, or null for the Stage. */
  context: StackedBox | null
}

/** Finds the first point where the paths of two boxes differ. */
export function findComparison(a: StackedBox, b: StackedBox): Comparison {
  let depth = 0
  while (a.path[depth] && a.path[depth] === b.path[depth]) depth++
  return {
    a: a.path[depth],
    b: b.path[depth],
    context: a.path[depth - 1] ?? null,
  }
}

/** Positive when `a` paints in front of `b`, negative when it paints behind. */
export function comparePaint(a: StackedBox, b: StackedBox): number {
  const compared = findComparison(a, b)
  // A box paints its own background before anything inside it.
  if (!compared.a) return compared.b ? -1 : 0
  if (!compared.b) return 1
  const { a: front, b: back } = compared
  return front.level === back.level
    ? front.order - back.order
    : front.level - back.level
}

/** Every box from back to front. */
export function paintOrder(boxes: StackedBox[]): StackedBox[] {
  return boxes.toSorted(comparePaint)
}
