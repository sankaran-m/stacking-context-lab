import type { Message } from '../i18n/message.ts'
import { assertDefined } from './assert-defined.ts'
import { isTrapped, spokenName } from './describe-box.ts'
import { stackBoxes } from './paint-order.ts'
import { hasChildren } from './relocate.ts'
import {
  isPortaled,
  type BoxColor,
  type Position,
  type Scene,
} from './scene.ts'

/** What one row of the layer list shows. The row of the Stage itself is not one of these. */
export interface Layer {
  id: string
  name: string
  color: BoxColor
  position: Position
  zIndex: number | null
  isInTopLayer: boolean
  isPortaled: boolean
  createsContext: boolean
  isTrapped: boolean
  spokenName: Message
  parent: { id: string; name: string; createsContext: boolean } | null
  hasChildren: boolean
  isFolded: boolean
  /** Its place among its siblings, starting at 1, and how many there are. */
  place: number
  siblings: number
}

/** Every row that is not hidden in a folded box, in logical tree order. */
export function listLayers(scene: Scene, folded: readonly string[]): Layer[] {
  const byId = new Map(stackBoxes(scene).map((entry) => [entry.box.id, entry]))
  const ordered = scene.boxes.flatMap((parent) => [
    parent,
    ...(folded.includes(parent.id) ? [] : parent.children),
  ])
  return ordered.map((item) => {
    const stacked = assertDefined(byId.get(item.id), `layer ${item.id}`)
    const { box, parent, createsContext } = stacked
    const list =
      parent && 'children' in parent.box ? parent.box.children : scene.boxes
    return {
      id: box.id,
      name: box.name,
      color: box.color,
      position: box.position,
      zIndex: box.zIndex,
      isInTopLayer: box.topLayer !== null,
      isPortaled: isPortaled(box),
      createsContext,
      isTrapped: isTrapped(stacked),
      spokenName: spokenName(stacked),
      parent: parent && {
        id: parent.box.id,
        name: parent.box.name,
        createsContext: parent.createsContext,
      },
      hasChildren: hasChildren(box),
      isFolded: folded.includes(box.id),
      place: list.findIndex(({ id }) => id === box.id) + 1,
      siblings: list.length,
    }
  })
}
