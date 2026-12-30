import { describe, expect, it } from 'vitest'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { createRandom, randomScene } from '../../tests/helpers/random-scene.ts'
import { comparePaint, stackBoxes } from '../engine/paint-order.ts'
import { findFront } from '../test/find-front.ts'
import { getFrame } from '../test/interact.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'

const sceneCount = 200

function sorted(contexts: Record<string, string[]>) {
  return Object.entries(contexts).sort(([a], [b]) => a.localeCompare(b))
}

describe('Paint order at 125% zoom', () => {
  it(
    'agrees with the browser and keeps only the approved contexts in 200 random scenes',
    { timeout: 60_000 },
    async () => {
      const random = createRandom(16)
      const wrong: string[] = []
      let pairs = 0
      await renderApp({
        width: 1700,
        height: 1650,
        view: { panelsHidden: true, zoom: 125 },
      })
      const frame = getFrame()

      for (let index = 0; index < sceneCount; index++) {
        const scene = randomScene(random)
        changeScene(scene)
        const expected = {
          ...expectedContexts(scene),
          frame: ['contain', 'transform'],
        }
        const contexts = JSON.stringify(sorted(findContexts(frame)))
        if (contexts !== JSON.stringify(sorted(expected))) {
          wrong.push(`scene ${index}: stray stacking context in ${contexts}`)
        }

        const boxes = stackBoxes(scene)
        for (const [position, a] of boxes.entries()) {
          for (const b of boxes.slice(position + 1)) {
            const painted = findFront(a.box.id, b.box.id)
            if (!painted) continue
            pairs++
            const front = comparePaint(a, b) > 0 ? a.box.id : b.box.id
            if (painted.length !== 2 || painted[0] !== front) {
              wrong.push(
                `scene ${index}: expected ${front} in front, got ${painted.join(', ')} in ${JSON.stringify(scene)}`,
              )
            }
          }
        }
      }
      expect(wrong).toEqual([])
      expect(pairs).toBeGreaterThan(500)
    },
  )
})
