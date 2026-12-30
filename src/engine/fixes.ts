import type { Message } from '../i18n/message.ts'
import { assertDefined } from './assert-defined.ts'
import { clipCss } from './box-style.ts'
import { findClippingParent } from './clipping.ts'
import { isTrapped } from './describe-box.ts'
import { comparePaint, stackBoxes, type StackedBox } from './paint-order.ts'
import type { Compared } from './reasons.ts'
import {
  changeBox,
  findBox,
  isPortaled,
  maxZIndex,
  options,
  plainParent,
  type FoundBox,
  type ParentBox,
  type Position,
  type Scene,
} from './scene.ts'

/** A change that is known to work, and the text of its button. */
export type Fix = { label: Message; id: string } & (
  | { type: 'change'; change: Partial<ParentBox> }
  /** For these two, only the browser can tell how to keep the box in place. */
  | { type: 'setPosition'; position: Position }
  /** Moves the box to the end of the Stage. */
  | { type: 'moveToStage' }
)

const noOptions = plainParent.options

/** Applies a fix. A box that moves to the Stage keeps its offsets, so it may move on screen. */
export function applyFix(scene: Scene, fix: Fix): Scene {
  if (fix.type === 'change') return changeBox(scene, fix.id, fix.change)
  if (fix.type === 'setPosition') {
    return changeBox(scene, fix.id, { position: fix.position })
  }
  const found = findBox(scene, fix.id)
  if (!found?.parent) return scene
  const { box, parent } = found
  const children = parent.children.filter((child) => child !== box)
  const moved: ParentBox = { ...box, ...plainParent }
  return {
    ...scene,
    boxes: [
      ...scene.boxes.map((other) =>
        other === parent ? { ...parent, children } : other,
      ),
      moved,
    ],
  }
}

/** Finds changes that bring a box in front of the one it is compared with. */
export function findFixes(
  scene: Scene,
  selected: StackedBox,
  { front, back }: Compared,
): Fix[] {
  const releasing = back === selected ? [] : release(selected, back)
  const candidates = [
    ...(front === selected.parent && !isPortaled(selected.box)
      ? [isolate(front)]
      : []),
    // Fixes that free a trapped box are already offered with its checks.
    ...releasing.filter((fix) => !isFreed(scene, selected, fix)),
    ...raise(back, front.level),
  ]
  return candidates.filter((fix) => {
    const find = stackWith(scene, fix)
    return comparePaint(find(selected), find(front)) > 0
  })
}

/** Finds changes that let the z-index of a trapped box count on the whole Stage. */
export function findTrappedFixes(scene: Scene, trapped: StackedBox): Fix[] {
  if (!trapped.parent || isPortaled(trapped.box)) return []
  return release(trapped, trapped.parent).filter((fix) =>
    isFreed(scene, trapped, fix),
  )
}

/** Finds changes after which no parent cuts off a box any more. */
export function findCutOffFixes(
  scene: Scene,
  { box }: FoundBox,
  parent: ParentBox,
): Fix[] {
  const { id, name } = box
  const candidates: Fix[] = [
    {
      type: 'change',
      id: parent.id,
      change: { clip: false },
      label: {
        key: 'fix.removeOptions',
        values: { name: parent.name },
        list: [clipCss],
      },
    },
    moveToStage(box),
    {
      type: 'setPosition',
      id,
      position: 'fixed',
      label: { key: 'clip.setFixed', values: { name } },
    },
  ]
  return candidates.filter((fix) => {
    const found = findBox(applyFix(scene, fix), id)
    return found !== undefined && !findClippingParent(found)
  })
}

function isFreed(scene: Scene, stacked: StackedBox, fix: Fix) {
  return isTrapped(stacked) && !isTrapped(stackWith(scene, fix)(stacked))
}

/** Stacks a copy of the scene with the fix, and returns a function that finds a box in it. */
function stackWith(scene: Scene, fix: Fix) {
  const boxes = stackBoxes(applyFix(scene, fix))
  return ({ box: { id } }: StackedBox) =>
    assertDefined(
      boxes.find(({ box }) => box.id === id),
      `box ${id}`,
    )
}

/**
 * Makes a parent a stacking context, so that its children cannot go behind it. A parent with a
 * child behind it has no options yet, because each of them would do the same. The other children
 * can still cover this one, which is what a negative level is for.
 */
function isolate({ box: { id, name } }: StackedBox): Fix {
  return {
    type: 'change',
    id,
    change: { options: { ...noOptions, isolation: true } },
    label: { key: 'fix.isolate', values: { name } },
  }
}

/** Lets a child out of the parent that stands in for it. */
function release(child: StackedBox, parent: StackedBox): Fix[] {
  return [...removeContext(parent), moveToStage(child.box)]
}

const moveToStage = ({ id, name }: Pick<ParentBox, 'id' | 'name'>): Fix => ({
  type: 'moveToStage',
  id,
  label: { key: 'fix.moveToStage', values: { name } },
})

/**
 * Removes what makes a parent a stacking context. A fixed or sticky parent stays one, but may
 * still come to the front.
 */
function removeContext({ box, zIndexApplies }: StackedBox): Fix[] {
  if (!('options' in box)) return []
  const { id, name } = box
  const list = options.filter((option) => box.options[option])
  if (list.length === 0) {
    const label: Message = { key: 'fix.setAuto', values: { name } }
    return [{ type: 'change', id, change: { zIndex: null }, label }]
  }
  const hasLevel = zIndexApplies && box.zIndex !== null
  return [
    {
      type: 'change',
      id,
      change: { options: noOptions, ...(hasLevel && { zIndex: null }) },
      label: {
        key: hasLevel ? 'fix.removeOptionsAndSetAuto' : 'fix.removeOptions',
        values: { name },
        list,
      },
    },
  ]
}

/** Gives a box the level above another one. The one above normal flow is 0. */
function raise({ box, zIndexApplies }: StackedBox, rival: number): Fix[] {
  const level = Math.floor(rival) + 1
  if (level > maxZIndex) return []
  const { id, name } = box
  const values = { name, level }
  return [
    zIndexApplies
      ? {
          type: 'change',
          id,
          change: { zIndex: level },
          label: { key: 'fix.setLevel', values },
        }
      : {
          type: 'change',
          id,
          // Without offsets, a relative box stays where it was as a static one.
          change: {
            position: 'relative',
            positionBefore: undefined,
            x: 0,
            y: 0,
            zIndex: level,
          },
          label: { key: 'fix.setRelativeAndLevel', values },
        },
  ]
}
