import { expect, test } from '@playwright/test'
import {
  child,
  parent,
  scene as buildScene,
} from '../../tests/helpers/build-scene.ts'
import { openScene } from '../helpers/saved-data.ts'
import { box, press } from '../helpers/stage-page.ts'

/** The longest a normal update may take, in milliseconds. A frame has 16. */
const limit = process.env.CI ? 16 : 8

/** Eight parents with four boxes each. */
const largeScene = buildScene(
  Array.from({ length: 8 }, (_, index) =>
    parent(`P${index}`, {
      x: 40 + (index % 4) * 200,
      y: 40 + Math.floor(index / 4) * 340,
      position: index % 2 ? 'relative' : 'absolute',
      children: Array.from({ length: 4 }, (_, nested) =>
        child(`P${index}C${nested}`, {
          x: 10 + nested * 20,
          y: 40 + nested * 20,
          position: nested % 2 ? 'relative' : 'absolute',
        }),
      ),
    }),
  ),
)

test.describe('Drag performance', () => {
  test('updates 40 boxes well within a frame', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 840 })
    await openScene(page, largeScene)
    await page.evaluate(() => {
      const times: number[] = []
      const request = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (callback) =>
        request((time) => {
          const start = performance.now()
          callback(time)
          times.push(performance.now() - start)
        })
      Object.assign(window, { times })
    })
    await box(page, 'P0C3').focus()
    await press(page, 'P0C3', { x: 90, y: 90 })
    for (let i = 1; i <= 60; i++) {
      await page.mouse.move(600 + i * 5, 400 + (i % 20) * 6)
    }
    await page.mouse.up()
    const times = await page.evaluate(
      () => (window as unknown as { times: number[] }).times,
    )
    const median = times.sort((a, b) => a - b)[Math.floor(times.length / 2)]!
    test.info().annotations.push({
      type: 'median update',
      description: `${median.toFixed(1)} ms over ${times.length} updates`,
    })
    expect(times.length).toBeGreaterThan(20)
    expect(median, 'median update in ms').toBeLessThanOrEqual(limit)
  })
})
