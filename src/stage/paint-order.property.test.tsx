import { describe, expect, it } from 'vitest'
import { changeScene, renderApp } from '../test/render-app.tsx'
import { comparePaint, stackBoxes } from '../engine/paint-order.ts'
import type { Edges } from '../engine/geometry.ts'
import { store } from '../state/store.ts'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { createRandom, randomScene } from '../../tests/helpers/random-scene.ts'

const sceneCount = 1000

/** The middle of the area two boxes share, unless it is too small or cannot be seen. */
function sharedPoint(a: Edges, b: Edges, frame: Edges) {
  const left = Math.max(a.left, b.left)
  const right = Math.min(a.right, b.right)
  const top = Math.max(a.top, b.top)
  const bottom = Math.min(a.bottom, b.bottom)
  // Rounded corners could leave a small area empty.
  if (right - left < 14 || bottom - top < 14) return null
  const point = { x: (left + right) / 2, y: (top + bottom) / 2 }
  const isVisible =
    point.x > 0 &&
    point.y > 0 &&
    point.x < frame.right &&
    point.y < frame.bottom
  return isVisible ? point : null
}

function sorted(contexts: Record<string, string[]>) {
  return Object.entries(contexts).sort(([a], [b]) => a.localeCompare(b))
}

describe('Paint order', () => {
  it(
    'agrees with the browser on what is in front, in 1,000 random scenes',
    { timeout: 60_000 },
    async () => {
      const random = createRandom(1)
      const wrong: string[] = []
      let pairs = 0
      await renderApp({
        width: 1700,
        height: 1650,
        view: { panelsHidden: true },
      })
      const canvas = document.querySelector('[data-part="canvas"]')!
      const origin = canvas.getBoundingClientRect()

      for (let index = 0; index < sceneCount; index++) {
        const scene = randomScene(random)
        changeScene(scene)
        const contexts = JSON.stringify(sorted(findContexts(canvas)))
        if (contexts !== JSON.stringify(sorted(expectedContexts(scene)))) {
          wrong.push(`scene ${index}: stray stacking context in ${contexts}`)
        }

        const boxes = stackBoxes(scene)
        const { boxes: edges, frame } = store.get().session.geometry!
        for (const [position, a] of boxes.entries()) {
          for (const b of boxes.slice(position + 1)) {
            const point = sharedPoint(edges[a.box.id]!, edges[b.box.id]!, frame)
            if (!point) continue
            pairs++
            const painted = document
              .elementsFromPoint(origin.left + point.x, origin.top + point.y)
              .map((element) => element.getAttribute('data-box'))
              .filter((id) => id === a.box.id || id === b.box.id)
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
      expect(pairs).toBeGreaterThan(5000)
    },
  )
})
