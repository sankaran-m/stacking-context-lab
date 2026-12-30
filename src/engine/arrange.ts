import {
  createId,
  findBox,
  type ChildBox,
  type ParentBox,
  type Scene,
} from './scene.ts'

/** Changes the list that a box is in: the boxes on the Stage, or the children of its parent. */
function changeList(
  scene: Scene,
  id: string,
  change: <Box extends ChildBox>(list: Box[], index: number) => Box[],
): Scene {
  const index = scene.boxes.findIndex((box) => box.id === id)
  if (index !== -1) return { ...scene, boxes: change(scene.boxes, index) }
  return {
    ...scene,
    boxes: scene.boxes.map((parent) => {
      const index = parent.children.findIndex((child) => child.id === id)
      return index === -1
        ? parent
        : { ...parent, children: change(parent.children, index) }
    }),
  }
}

const changeParent = (
  scene: Scene,
  id: string,
  change: (parent: ParentBox) => ParentBox,
): Scene => ({
  ...scene,
  boxes: scene.boxes.map((box) => (box.id === id ? change(box) : box)),
})

export function appendChild(scene: Scene, parentId: string, child: ChildBox) {
  return changeParent(scene, parentId, (parent) => ({
    ...parent,
    children: [...parent.children, child],
  }))
}

/** Puts a copy of a box directly after it. Children are copied too, and keep their names. */
export function insertCopy(
  scene: Scene,
  id: string,
  copy: { id: string; name: string },
): Scene {
  const inserted = changeList(scene, id, (list, index) =>
    list.flatMap((box, at) =>
      at === index ? [box, { ...box, ...copy }] : box,
    ),
  )
  return changeParent(inserted, copy.id, (parent) => ({
    ...parent,
    children: parent.children.map((child) => ({ ...child, id: createId() })),
  }))
}

/** Removes a box and its children. */
export function removeBox(scene: Scene, id: string): Scene {
  return changeList(scene, id, (list, index) => list.toSpliced(index, 1))
}

/** What to select once a box is gone: its parent, the next box, or the previous one. */
export function neighborOf(scene: Scene, id: string): string | null {
  const found = findBox(scene, id)
  if (found?.parent) return found.parent.id
  const index = scene.boxes.findIndex((box) => box.id === id)
  if (index === -1) return null
  const neighbor = scene.boxes[index + 1] ?? scene.boxes[index - 1]
  return neighbor?.id ?? null
}

/** Moves a box one place earlier (-1) or later (1) among its siblings, if there is one. */
export function reorderBox(scene: Scene, id: string, by: -1 | 1): Scene {
  return changeList(scene, id, (list, index) => {
    const target = index + by
    if (target < 0 || target >= list.length) return list
    const moved = list.slice(index, index + 1)
    return list.toSpliced(index, 1).toSpliced(target, 0, ...moved)
  })
}
