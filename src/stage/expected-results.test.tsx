import { expect, it } from 'vitest'
import { changeScene, renderApp } from '../__tests__/render-app.tsx'
import {
  actionCases,
  differences,
  sceneCases,
  type ActionCase,
  type Edges,
} from '../engine/__tests__/expected-results.ts'
import { toScene } from '../engine/__tests__/scene-from-case.ts'
import { moveBox } from '../engine/move.ts'
import { resizeBox } from '../engine/resize.ts'
import type { Scene } from '../engine/scene.ts'
import { commit } from '../state/commands.ts'
import { store } from '../state/store.ts'

/** The window size that leaves 880 × 792px for the Stage, as in the expected results. */
const window = { width: 1440, height: 840 }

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
  throw new Error(`${action.type} is not built yet`)
}

it('draws the 61 expected scenes, with parents grown around their children', async () => {
  await renderApp(window)
  const wrong: string[] = []
  for (const expected of sceneCases) {
    await changeScene(toScene(expected.scene))
    const found = differences(expected.positions, positions(), 1)
    wrong.push(...found.map((line) => `${expected.case} > ${line}`))
  }
  expect(wrong).toEqual([])
})

it.each([
  ['move', 120],
  ['resize', 96],
] as const)('matches every expected %s', async (type, count) => {
  await renderApp(window)
  const cases = actionCases.filter(({ action }) => action.type === type)
  expect(cases).toHaveLength(count)
  const wrong: string[] = []
  for (const expected of cases) {
    const scene = toScene(expected.scene)
    await changeScene(scene)
    commit(act(scene, expected))
    const found = [
      ...differences(toScene(expected.result), store.get().scene),
      ...differences(expected.positions, positions(), 1),
    ]
    wrong.push(...found.map((line) => `${expected.case} > ${line}`))
  }
  expect(wrong).toEqual([])
})
