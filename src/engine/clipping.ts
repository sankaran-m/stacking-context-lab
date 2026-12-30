import type { Message } from '../i18n/message.ts'
import { borderWidth } from './box-style.ts'
import { isContained } from './containing-block.ts'
import { edgesOf, type Edges, type Geometry } from './geometry.ts'
import { hasArea, intersect } from './overlaps.ts'
import type { FoundBox, ParentBox, Scene } from './scene.ts'

/** The parent that cuts off a box where it sticks out. A box it does not contain is safe. */
export function findClippingParent({
  box,
  parent,
}: FoundBox): ParentBox | null {
  return parent?.clip && isContained(box, parent) ? parent : null
}

/** The part of every box that its parent leaves. The edges are the wrong way round if it is none. */
export function visibleBoxes(
  { boxes }: Scene,
  edges: Geometry['boxes'],
): Geometry['boxes'] {
  const visible = { ...edges }
  for (const parent of boxes) {
    for (const box of parent.children) {
      if (!findClippingParent({ box, parent })) continue
      const inside = insideOf(edgesOf(edges, parent.id))
      visible[box.id] = intersect(edgesOf(edges, box.id), inside)
    }
  }
  return visible
}

/** The parts of a box that its parent cuts off, none of which overlap. */
export function findMissingParts(
  found: FoundBox,
  edges: Geometry['boxes'],
): Edges[] {
  const parent = findClippingParent(found)
  if (!parent) return []
  const own = edgesOf(edges, found.box.id)
  const inside = insideOf(edgesOf(edges, parent.id))
  const visible = intersect(own, inside)
  if (!hasArea(visible)) return [own]
  const { top, bottom } = visible
  return [
    { ...own, bottom: top },
    { ...own, top, bottom, right: visible.left },
    { ...own, top, bottom, left: visible.right },
    { ...own, top: bottom },
  ].filter(hasArea)
}

/** Says why a part of the box cannot be seen, with a message for each sentence. */
export function explainCutOff(
  { box: { name } }: FoundBox,
  { name: parent }: ParentBox,
  isComplete: boolean,
): Message[] {
  return [
    {
      key: isComplete ? 'clip.completely' : 'clip.partly',
      values: { name, parent },
    },
    { key: 'clip.noLevelHelps' },
  ]
}

/** What the switch in the properties panel does, and which children it does not affect. */
export function describeClipping(parent: ParentBox): Message[] {
  const list = parent.children
    .filter((box) => !findClippingParent({ box, parent }))
    .map(({ name }) => name)
  const { name } = parent
  return [
    { key: 'clip.note', values: { name } },
    ...(list.length > 0
      ? [{ key: 'clip.notCutOff', values: { parent: name }, list } as const]
      : []),
  ]
}

/** `overflow` cuts off at the inner side of the border. */
function insideOf({ left, top, right, bottom }: Edges): Edges {
  return {
    left: left + borderWidth,
    top: top + borderWidth,
    right: right - borderWidth,
    bottom: bottom - borderWidth,
  }
}
