import { findAnchor, type Anchor } from '../engine/containing-block.ts'
import { edgesOf, type Edges, type Geometry } from '../engine/geometry.ts'
import {
  changeBox,
  findBox,
  type ParentBox,
  type Scene,
} from '../engine/scene.ts'
import type { Message } from '../i18n/message.ts'
import { probe } from './commands.ts'

/** Changes the offsets of a box so that it is drawn where it was before. */
export function holdInPlace(scene: Scene, id: string, before: Edges): Scene {
  const box = findBox(scene, id)?.box
  if (!box) return scene
  // A sticky box may be drawn where it sticks, and not where its margins put it.
  const drawn =
    box.position === 'sticky'
      ? changeBox(scene, id, { position: 'relative' })
      : scene
  const { left, top } = edgesOf(probe(drawn).boxes, id)
  return changeBox(scene, id, {
    x: Math.round(box.x + before.left - left),
    y: Math.round(box.y + before.top - top),
  })
}

/**
 * After a change to a parent, some of its children may count their offsets from something else.
 * Holds them in place, and says what they count from now.
 */
export function holdChildrenInPlace(
  scene: Scene,
  changed: Scene,
  id: string,
  { boxes }: Geometry,
): { held: Scene; messages: Message[] } {
  const before = findBox(scene, id)
  const after = findBox(changed, id)
  if (!before || !after || before.parent || after.parent)
    return { held: changed, messages: [] }

  const parent = after.box
  const moved = parent.children.filter(
    (child) => findAnchor(child, before.box) !== findAnchor(child, parent),
  )
  const held = moved.reduce(
    (result, child) => holdInPlace(result, child.id, edgesOf(boxes, child.id)),
    changed,
  )
  const messages = (['parent', 'canvas', 'frame'] as const).flatMap(
    (anchor) => {
      const names = moved
        .filter((child) => findAnchor(child, parent) === anchor)
        .map(({ name }) => name)
      return names.length > 0 ? [describeAnchor(names, anchor, parent)] : []
    },
  )
  return { held, messages }
}

function describeAnchor(
  list: string[],
  anchor: Exclude<Anchor, 'flow'>,
  parent: ParentBox,
): Message {
  if (anchor === 'parent') {
    const values = { parent: parent.name }
    return { key: 'message.positionedFromParent', values, list }
  }
  if (anchor === 'canvas') return { key: 'message.positionedFromStage', list }
  return { key: 'message.positionedFromViewport', list }
}
