import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { getCanvas } from '../test/interact.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import {
  actionCases,
  differences,
  sceneCases,
  type ActionCase,
  type Edges,
} from '../../tests/helpers/expected-results.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { toScene } from '../../tests/helpers/scene-from-case.ts'
import { moveBox } from '../engine/move.ts'
import { resizeBox } from '../engine/resize.ts'
import { findBox, type Scene } from '../engine/scene.ts'
import {
  addBox,
  addChild,
  deleteBox,
  duplicateBox,
  moveLayer,
} from '../state/box-commands.ts'
import { commit, select } from '../state/commands.ts'
import { keepSize, setOption, setPosition } from '../state/property-commands.ts'
import { store } from '../state/store.ts'

/** The window size that leaves 880 × 792px for the Stage, as in the recorded cases. */
const size = { width: 1440, height: 900 }

function positions() {
  const { boxes } = store.get().session.geometry!
  return Object.fromEntries(
    Object.entries(boxes).map(([id, { left, top, right, bottom }]) => [
      id,
      [left, top, right, bottom] satisfies Edges,
    ]),
  )
}

function act(scene: Scene, { action }: ActionCase) {
  const geometry = store.get().session.geometry!
  if (action.type === 'move') {
    const [x, y] = action.by
    return moveBox(scene, action.box, { x, y }, geometry)
  }
  if (action.type === 'resize') {
    const [x, y] = action.by
    const { box, handle, shift } = action
    return resizeBox(scene, box, handle, { x, y }, geometry, !shift)
  }
  throw new Error(`${action.type} is not a move or a resize`)
}

/** Runs a recorded action through its command, the way the interface does. */
function run({ action }: ActionCase) {
  if (action.type === 'duplicate') duplicateBox(action.box)
  else if (action.type === 'delete') deleteBox(action.box)
  else if (action.type === 'addBox') repeat(action.times, addBox)
  else if (action.type === 'addChild') {
    select(action.to)
    repeat(action.times, () => addChild(store.get().view.selected!))
  } else if (action.type === 'reparent') {
    moveLayer(action.box, { side: 'inside', target: action.to })
  } else if (action.type === 'setPosition') {
    setPosition(action.box, action.value)
  } else if (action.type === 'setOption') {
    setOption(action.box, action.option, action.value)
  } else if (action.type === 'keepSize') keepSize(action.box)
  else throw new Error(`${action.type} has no command`)
}

function repeat(times: number, act: () => void) {
  for (let i = 0; i < times; i++) act()
}

const nameOf = (id: string) => findBox(store.get().scene, id)!.box.name

/** The scene with names as ids, like the recorded ones. New boxes have random ids. */
function sceneByName(): Scene {
  const { scene } = store.get()
  return {
    ...scene,
    boxes: scene.boxes.map((box) => ({
      ...box,
      id: box.name,
      children: box.children.map((child) => ({
        ...child,
        id: child.name,
        positionBefore: undefined,
      })),
      // The recorded scenes do not have these fields.
      solid: undefined,
      positionBefore: undefined,
    })),
  }
}

const positionsByName = () =>
  Object.fromEntries(
    Object.entries(positions()).map(([id, edges]) => [nameOf(id), edges]),
  )

describe('Recorded cases', () => {
  it('draws every scene, with parents grown around their children', async () => {
    await renderApp(size)
    const wrong: string[] = []
    for (const expected of sceneCases) {
      changeScene(toScene(expected.scene))
      const found = differences(expected.positions, positions(), 1)
      wrong.push(...found.map((line) => `${expected.case} > ${line}`))
    }
    expect(wrong).toEqual([])
  })

  it.each([
    ['move', 120],
    ['resize', 96],
  ] as const)(
    'matches every recorded %s, all %s of them',
    async (type, count) => {
      await renderApp(size)
      const cases = actionCases.filter(({ action }) => action.type === type)
      expect(cases).toHaveLength(count)
      const wrong: string[] = []
      for (const expected of cases) {
        const scene = toScene(expected.scene)
        changeScene(scene)
        commit(act(scene, expected))
        const found = [
          ...differences(toScene(expected.result), store.get().scene),
          ...differences(expected.positions, positions(), 1),
        ]
        wrong.push(...found.map((line) => `${expected.case} > ${line}`))
      }
      expect(wrong).toEqual([])
    },
  )

  it.each([
    ['duplicate', 3],
    ['delete', 5],
    ['addBox', 1],
    ['addChild', 2],
    ['reparent', 31],
    ['setPosition', 40],
    ['setOption', 64],
    ['keepSize', 1],
  ] as const)(
    'matches every recorded %s, all %s of them',
    async (type, count) => {
      await renderApp(size)
      const cases = actionCases.filter(({ action }) => action.type === type)
      expect(cases).toHaveLength(count)
      for (const expected of cases) {
        changeScene(toScene(expected.scene))
        select(null)
        run(expected)
        expect(sceneByName(), expected.case).toEqual(toScene(expected.result))
        expect(
          differences(expected.positions, positionsByName(), 1),
          expected.case,
        ).toEqual([])
        const { selected } = store.get().view
        expect(selected && nameOf(selected), expected.case).toBe(
          expected.selected,
        )
        expect(findContexts(getCanvas()), expected.case).toEqual(
          expectedContexts(store.get().scene),
        )
        if (expected.message === null) continue
        await expect.element(page.getByText(expected.message)).toBeVisible()
      }
    },
  )
})
