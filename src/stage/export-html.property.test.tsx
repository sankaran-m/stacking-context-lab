import { describe, expect, it } from 'vitest'
import { createRandom, randomScene } from '../../tests/helpers/random-scene.ts'
import { exportHtml } from '../engine/export-html.ts'
import { comparePaint, stackBoxes } from '../engine/paint-order.ts'
import { getBox, getCanvas } from '../test/interact.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'
import { store } from '../state/store.ts'

const sceneCount = 60

function loadHtml(iframe: HTMLIFrameElement, html: string) {
  return new Promise<Document>((resolve) => {
    iframe.onload = () => resolve(iframe.contentDocument!)
    iframe.srcdoc = html
  })
}

describe('HTML export', () => {
  it(
    'matches Stage positions, sizes and paint order within 1px in 60 random scenes',
    { timeout: 60_000 },
    async () => {
      await renderApp({
        width: 1700,
        height: 1600,
        view: { panelsHidden: true, selected: null, zoom: 100 },
      })
      const iframe = document.createElement('iframe')
      Object.assign(iframe.style, {
        position: 'fixed',
        left: '0',
        top: '0',
        width: '1700px',
        height: '1600px',
        border: '0',
        visibility: 'hidden',
      })
      document.body.append(iframe)

      try {
        const random = createRandom(17)
        const wrong: string[] = []
        let pairs = 0

        for (let index = 0; index < sceneCount; index++) {
          const scene = randomScene(random)
          changeScene(scene)
          for (const animation of document.getAnimations()) animation.finish()
          const geometry = store.get().session.geometry!
          const html = exportHtml(scene, geometry, 'Export test')
          const page = await loadHtml(iframe, html)
          const stageOrigin = getCanvas().getBoundingClientRect()
          const exportOrigin = page
            .querySelector('.flow')!
            .getBoundingClientRect()

          const entries = stackBoxes(scene)
          const exportedBoxes = new Map<string, HTMLElement>()
          const elements = [...page.querySelectorAll<HTMLElement>('.blk')]
          entries.forEach(({ box }, i) => {
            const name = elements[i]?.querySelector('b')?.textContent
            if (name === box.name) exportedBoxes.set(box.id, elements[i]!)
          })

          for (const { box } of entries) {
            const stageRect = getBox(box.id).getBoundingClientRect()
            const exported = exportedBoxes.get(box.id)
            if (!exported) {
              wrong.push(`scene ${index}: missing ${box.id}`)
              continue
            }
            const exportRect = exported.getBoundingClientRect()
            const diffs = [
              Math.abs(
                stageRect.left -
                  stageOrigin.left -
                  (exportRect.left - exportOrigin.left),
              ),
              Math.abs(
                stageRect.top -
                  stageOrigin.top -
                  (exportRect.top - exportOrigin.top),
              ),
              Math.abs(stageRect.width - exportRect.width),
              Math.abs(stageRect.height - exportRect.height),
            ]
            if (diffs.some((diff) => diff > 1)) {
              wrong.push(
                `scene ${index}: ${box.id} differs by ${diffs.join(', ')}`,
              )
            }
          }

          for (const [pos, a] of entries.entries()) {
            for (const b of entries.slice(pos + 1)) {
              const rectA = exportedBoxes.get(a.box.id)?.getBoundingClientRect()
              const rectB = exportedBoxes.get(b.box.id)?.getBoundingClientRect()
              if (!rectA || !rectB) continue
              const left = Math.max(rectA.left, rectB.left)
              const right = Math.min(rectA.right, rectB.right)
              const top = Math.max(rectA.top, rectB.top)
              const bottom = Math.min(rectA.bottom, rectB.bottom)
              if (right - left < 14 || bottom - top < 14) continue
              const x = (left + right) / 2
              const y = (top + bottom) / 2
              if (x < 0 || y < 0 || x >= 1700 || y >= 1600) continue
              const hit = page
                .elementsFromPoint(x, y)
                .filter(
                  (el) =>
                    el === exportedBoxes.get(a.box.id) ||
                    el === exportedBoxes.get(b.box.id),
                )
              if (hit.length !== 2) continue
              pairs++
              const front =
                comparePaint(a, b) > 0
                  ? exportedBoxes.get(a.box.id)
                  : exportedBoxes.get(b.box.id)
              if (hit[0] !== front) {
                wrong.push(
                  `scene ${index}: wrong order for ${a.box.id} and ${b.box.id}`,
                )
              }
            }
          }
          if (wrong.length > 5) break
        }
        expect(wrong).toEqual([])
        expect(pairs).toBeGreaterThan(100)
      } finally {
        iframe.remove()
      }
    },
  )
})
