import { describe, expect, it } from 'vitest'
import { changeScene, renderApp } from '../test/render-app.tsx'
import {
  actionCases,
  differences,
  sceneCases,
  type ActionCase,
  type Edges,
} from '../../tests/helpers/expected-results.ts'
import { toScene } from '../../tests/helpers/scene-from-case.ts'
import { moveBox } from '../engine/move.ts'
import { resizeBox } from '../engine/resize.ts'
import type { Scene } from '../engine/scene.ts'
import { commit } from '../state/commands.ts'
import { store } from '../state/store.ts'

/** The window size that leaves 880 × 792px for the Stage, as in the recorded cases. */
const size = { width: 1440, height: 840 }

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
})
