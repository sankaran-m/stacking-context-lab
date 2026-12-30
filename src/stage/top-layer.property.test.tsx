import { describe, expect, it } from 'vitest'
import { page as browser } from 'vitest/browser'
import { createRandom, randomScene } from '../../tests/helpers/random-scene.ts'
import { comparePaint, stackBoxes } from '../engine/paint-order.ts'
import type { Scene } from '../engine/scene.ts'
import { findFront } from '../test/find-front.ts'
import { getBox, getFrame } from '../test/interact.ts'
import { addRealPage, openForReal } from '../test/real-top-layer.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'

const sceneCount = 300
const width = 700

function nextScene(random: () => number): Scene {
  for (;;) {
    const scene = randomScene(random)
    const boxes = scene.boxes.flatMap((box) => [box, ...box.children])
    if (boxes.some(({ topLayer }) => topLayer)) return scene
  }
}

/** Left, top, width and height of a box, from the corner of the Stage it is on. */
function placeOf(box: Element, stage: Element) {
  const { left, top, width, height } = box.getBoundingClientRect()
  const origin = stage.getBoundingClientRect()
  return [left - origin.left, top - origin.top, width, height]
    .map((value) => Math.round(value * 10) / 10)
    .join(' ')
}

function nextFrames(target: Window | null) {
  return new Promise<void>((resolve) => {
    if (!target) return resolve()
    target.requestAnimationFrame(() =>
      target.requestAnimationFrame(() => resolve()),
    )
  })
}

/** Counts the pixels in which the Stage differs from the page to its right. */
async function countDifferences() {
  const { top } = getFrame().getBoundingClientRect()
  const picture = await browser.screenshot({ save: false })
  const response = await fetch(`data:image/png;base64,${picture}`)
  const image = await createImageBitmap(await response.blob())
  const canvas = new OffscreenCanvas(image.width, image.height)
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.drawImage(image, 0, 0)
  const { data } = context.getImageData(0, 0, image.width, image.height)
  let count = 0
  let minX = image.width
  let minY = image.height
  let maxX = -1
  let maxY = -1
  let sample = ''
  for (let y = Math.ceil(top); y < image.height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * image.width + x) * 4
      const isEqual = [at, at + 1, at + 2].every(
        (part) => Math.abs(data[part]! - data[part + width * 4]!) <= 8,
      )
      if (isEqual) continue
      count++
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
      if (!sample) {
        const left = [data[at], data[at + 1], data[at + 2]].join(',')
        const right = [
          data[at + width * 4],
          data[at + width * 4 + 1],
          data[at + width * 4 + 2],
        ].join(',')
        sample = `(${x},${y}) ${left} vs ${right}`
      }
    }
  }
  return { count, area: `${minX},${minY}..${maxX},${maxY}`, sample }
}

describe('Top layer', () => {
  it(
    'looks like real dialogs and popovers, in 300 random scenes',
    { timeout: 110_000 },
    async () => {
      await renderApp({
        width: width * 2,
        height: 700,
        view: { panelsHidden: true, selected: null, zoom: 100 },
      })
      const root = document.getElementById('root')!
      root.style.width = `${width}px`
      const style = document.createElement('style')
      // What is in front of the Stage is not part of the comparison, and Linux
      // renders top-layer text with different subpixel antialiasing than normal boxes.
      style.textContent =
        '[role="toolbar"] { display: none } [data-box] { color: transparent !important }'
      document.head.append(style)
      try {
        await document.fonts.ready
        await nextFrames(window)
        const page = await addRealPage(width)
        const iframe = document.querySelector('iframe')!
        const random = createRandom(7)
        const wrong: string[] = []
        let pairs = 0

        for (let index = 0; index < sceneCount; index++) {
          const scene = nextScene(random)
          const report = (problem: string) =>
            wrong.push(`scene ${index}: ${problem} in ${JSON.stringify(scene)}`)
          changeScene(scene)
          const frameRect = getFrame().getBoundingClientRect()
          iframe.style.top = `${frameRect.top}px`
          iframe.style.width = `${frameRect.width}px`
          iframe.style.height = `${frameRect.height}px`
          const findReal = openForReal(page, scene)
          for (const stage of [document, page]) {
            const scroller = stage.querySelector('[data-part="scroller"]')!
            scroller.scrollTop = index % 3 === 0 ? 120 : 0
          }
          for (const stage of [document, page]) {
            for (const animation of stage.getAnimations()) animation.finish()
          }
          await Promise.all([nextFrames(window), nextFrames(page.defaultView)])

          const boxes = stackBoxes(scene)
          for (const { box } of boxes) {
            const here = placeOf(getBox(box.id), getFrame())
            const real = placeOf(findReal(box.id), page.documentElement)
            if (here !== real) report(`${box.id} is at ${here}, not at ${real}`)
          }
          for (const [position, a] of boxes.entries()) {
            for (const b of boxes.slice(position + 1)) {
              // Behind a dialog, the browser finds no boxes. The pixels have to be enough there.
              const painted = findFront(a.box.id, b.box.id, page)
              if (painted?.length !== 2) continue
              pairs++
              const front = comparePaint(a, b) > 0 ? a.box.id : b.box.id
              if (painted[0] !== front) report(`${painted[0]} is in front`)
            }
          }
          // Rounded corners may differ by a few pixels.
          const different = await countDifferences()
          if (different.count > 20) {
            report(
              `${different.count} pixels differ at ${different.area} [${different.sample}]`,
            )
          }
          // Enough to see what is wrong.
          if (wrong.length > 5) break
        }
        expect(wrong).toEqual([])
        expect(pairs).toBeGreaterThan(500)
      } finally {
        style.remove()
      }
    },
  )
})
