import { findClippingParent } from './clipping.ts'
import { findAnchor } from './containing-block.ts'
import { comparePaint, stackBoxes } from './paint-order.ts'
import { findBox, type Position, type Scene } from './scene.ts'

/**
 * Questions about how a scene is stacked, for deciding whether it is solved. They never look at
 * where the boxes are. If a box does not exist any more, the answer is no.
 */
export function askAbout(scene: Scene, toId = (name: string) => name) {
  const boxes = stackBoxes(scene)
  const find = (name: string) => findBox(scene, toId(name))
  const placeInDom = (name: string) =>
    boxes.findIndex(({ box }) => box.id === toId(name))
  return {
    /** Whether each box is in front of the next one. */
    isFrontToBack: (...names: string[]) => {
      const stacked = names.map((name) => boxes[placeInDom(name)])
      return stacked.every((box, index) => {
        const inFront = stacked[index - 1]
        if (!box) return false
        return index === 0 || (inFront && comparePaint(inFront, box) > 0)
      })
    },
    comesBefore: (first: string, second: string) =>
      placeInDom(first) !== -1 && placeInDom(first) < placeInDom(second),
    hasPosition: (name: string, ...positions: Position[]) => {
      const found = find(name)
      return found !== undefined && positions.includes(found.box.position)
    },
    /** Whether a parent cuts off this child where it sticks out. */
    isCutOffBy: (name: string, parent: string) => {
      const found = find(name)
      return (
        found !== undefined && findClippingParent(found)?.id === toId(parent)
      )
    },
    /** Whether a box is always drawn in full. */
    isNeverCutOff: (name: string) => {
      const found = find(name)
      return found !== undefined && !findClippingParent(found)
    },
    /** Whether a box is fixed, and holds still while the page scrolls. */
    isFixedToViewport: (name: string) => {
      const found = find(name)
      return (
        found?.box.position === 'fixed' &&
        findAnchor(found.box, found.parent) === 'frame'
      )
    },
  }
}

export type Questions = ReturnType<typeof askAbout>
