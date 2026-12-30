import { expect, test, type Page } from '@playwright/test'
import {
  child,
  parent,
  scene as buildScene,
} from '../src/engine/__tests__/build-scene.ts'
import { findBox } from '../src/engine/scene.ts'
import { expectedContexts } from '../src/stage/__tests__/expected-contexts.ts'
import { findContexts } from '../src/stage/__tests__/find-contexts.ts'
import { openScene, readSaved } from './saved-data.ts'

const readBox = async (page: Page, id: string) =>
  findBox((await readSaved(page)).scene, id)!.box
const readSelected = async (page: Page) => (await readSaved(page)).view.selected
const box = (page: Page, id: string) => page.locator(`[data-box="${id}"]`)
/** An offset as it is drawn, also in the middle of a drag. */
const drawn = (page: Page, id: string, side: 'left' | 'top') =>
  box(page, id).evaluate((element, name) => element.style[name], side)
const outline = (page: Page) => page.locator('[data-part="outline"]')
const stage = (page: Page) => page.getByRole('region', { name: /^Stage/ })

/** Checks that nothing but the scene itself creates a stacking context. */
async function expectNoStrayContext(page: Page) {
  const { scene } = await readSaved(page)
  const canvas = page.locator('[data-part="canvas"]')
  expect(await canvas.evaluate(findContexts)).toEqual(expectedContexts(scene))
}

/** Presses at a point inside a box and moves by a distance, without releasing. */
async function press(
  page: Page,
  id: string,
  at: { x: number; y: number },
  by: { x: number; y: number } = { x: 0, y: 0 },
) {
  const start = (await box(page, id).boundingBox())!
  await page.mouse.move(start.x + at.x, start.y + at.y)
  await page.mouse.down()
  if (by.x || by.y) {
    await page.mouse.move(start.x + at.x + by.x, start.y + at.y + by.y, {
      steps: 4,
    })
  }
}

async function pull(page: Page, handle: string, x: number, y: number) {
  const start = (await page.locator(`[data-handle="${handle}"]`).boundingBox())!
  await page.mouse.move(start.x + 11, start.y + 11)
  await page.mouse.down()
  await page.mouse.move(start.x + 11 + x, start.y + 11 + y, { steps: 4 })
}

const cardCorner = { x: 20, y: 200 }

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 840 })
  await page.goto('./')
  await expect(box(page, 'card')).toBeVisible()
})

test('selects by pressing or focusing, and clears with Escape or an empty press', async ({
  page,
}) => {
  await press(page, 'card', cardCorner)
  await page.mouse.up()
  expect(await readSelected(page)).toBe('card')
  await expect(box(page, 'card')).toBeFocused()

  await page.keyboard.press('Escape')
  expect(await readSelected(page)).toBeNull()
  await expect(stage(page)).toBeFocused()
  await expect(outline(page)).toHaveCount(0)

  await page.keyboard.press('Tab')
  expect(await readSelected(page)).toBe('header')
  const canvas = (await stage(page).boundingBox())!
  await page.mouse.click(canvas.x + 800, canvas.y + 300)
  expect(await readSelected(page)).toBeNull()
})

test('the outline stays on its box while the Stage scrolls', async ({
  page,
}) => {
  for (const [id, distance] of [
    ['header', 0],
    ['card', -100],
  ] as const) {
    await press(page, id, { x: 20, y: 60 })
    await page.mouse.up()
    // Reads both in the same task as the scroll, so an outline that catches up later fails.
    const [before, outlineAfter, boxAfter] = await stage(page).evaluate(
      (scroller, selector) => {
        const read = (query: string) => {
          const { x, y, width, height } = document
            .querySelector(query)!
            .getBoundingClientRect()
          return { x, y, width, height }
        }
        const start = read('[data-part="outline"]')
        scroller.scrollTop = 100
        return [start, read('[data-part="outline"]'), read(selector)] as const
      },
      `[data-box="${id}"]`,
    )
    expect(outlineAfter).toEqual({ ...before, y: before.y + distance })
    expect(outlineAfter).toEqual(boxAfter)
    await stage(page).evaluate((scroller) => (scroller.scrollTop = 0))
  }
})

test('drags a box, but not for a small movement', async ({ page }) => {
  await press(page, 'card', cardCorner, { x: 3, y: 0 })
  await page.mouse.up()
  expect(await readBox(page, 'card')).toMatchObject({ x: 0, y: 110 })

  await press(page, 'card', cardCorner, { x: 50, y: 30 })
  await expect.poll(() => drawn(page, 'card', 'left')).toBe('50px')
  await expect(page.locator('[data-moving]')).toHaveCount(1)
  await expectNoStrayContext(page)
  await page.mouse.up()
  expect(await readBox(page, 'card')).toMatchObject({ x: 50, y: 140 })
  await expect(page.locator('[data-moving]')).toHaveCount(0)

  // The box no longer follows the pointer.
  await page.mouse.move(900, 600)
  expect(await readBox(page, 'card')).toMatchObject({ x: 50, y: 140 })
})

test('stops at the edge of the canvas, even when the pointer leaves the Stage', async ({
  page,
}) => {
  await press(page, 'card', cardCorner, { x: -290, y: 0 })
  await page.mouse.up()
  expect(await readBox(page, 'card')).toMatchObject({ x: -40, y: 110 })
})

test('stays under the pointer when the Stage scrolls during a drag', async ({
  page,
}) => {
  await press(page, 'card', cardCorner, { x: 10, y: 10 })
  await page.mouse.wheel(0, 100)
  await expect.poll(() => drawn(page, 'card', 'top')).toBe('220px')
  await page.mouse.up()
  expect(await readBox(page, 'card')).toMatchObject({ x: 10, y: 220 })
})

test('moves with the arrow keys', async ({ page }) => {
  await box(page, 'card').focus()
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Shift+ArrowDown')
  expect(await readBox(page, 'card')).toMatchObject({ x: 20, y: 130 })
  await expect(box(page, 'card')).toBeFocused()
  expect(await stage(page).evaluate((element) => element.scrollTop)).toBe(0)
})

test('explains why a static box does not move, and offers to change it', async ({
  page,
}) => {
  const before = await box(page, 'section-2').boundingBox()
  const message = page.getByText(
    'Section 2 is static, so left and top can’t move it',
  )
  await press(page, 'section-2', { x: 300, y: 60 }, { x: 40, y: 20 })
  await expect(message).toBeVisible()
  await page.mouse.up()
  expect(await box(page, 'section-2').boundingBox()).toEqual(before)

  await page.getByRole('button', { name: 'Make it relative' }).click()
  await expect(message).toBeHidden()
  const { position, x, y } = await readBox(page, 'section-2')
  expect([position, x, y]).toEqual(['relative', 0, 0])
  expect(await box(page, 'section-2').boundingBox()).toEqual(before)

  await box(page, 'section-1').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByText('Section 1 is static')).toBeVisible()
})

test('resizes with edges and corners', async ({ page }) => {
  const size = async () => {
    const { width, height } = await readBox(page, 'card')
    return [width, height]
  }
  const label = page.locator('[data-part="size"]')
  await box(page, 'card').focus()
  await expect(page.locator('[data-handle]')).toHaveCount(8)
  await expect(label).toHaveCount(0)

  // The middle of each handle, from the top left corner of Card (350 × 290).
  const card = (await box(page, 'card').boundingBox())!
  const middles = await page.locator('[data-handle]').evaluateAll((elements) =>
    elements.map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect()
      return [
        element.getAttribute('data-handle'),
        x + width / 2,
        y + height / 2,
      ] as const
    }),
  )
  expect(middles.map(([name, x, y]) => [name, x - card.x, y - card.y])).toEqual(
    [
      ['nw', 0, 0],
      ['n', 175, 0],
      ['ne', 350, 0],
      ['e', 350, 145],
      ['se', 350, 290],
      ['s', 175, 290],
      ['sw', 0, 290],
      ['w', 0, 145],
    ],
  )

  await pull(page, 'e', 47, 0)
  await expect(label).toHaveText('400 × 290')
  await expectNoStrayContext(page)
  await page.mouse.up()
  expect(await size()).toEqual([400, 290])
  await expect(box(page, 'card')).toBeFocused()

  await pull(page, 'e', -103, 0)
  await expect(label).toHaveText('290 × 290, square')
  await page.mouse.up()
  await expect(label).toHaveCount(0)

  await pull(page, 'se', 44, 10)
  await page.mouse.up()
  expect(await size()).toEqual([330, 330])

  await page.keyboard.down('Shift')
  await pull(page, 'se', 44, 10)
  await page.mouse.up()
  await page.keyboard.up('Shift')
  expect(await size()).toEqual([370, 340])

  await box(page, 'section-1').focus()
  await expect(page.locator('[data-handle]')).toHaveCount(3)
})

test('adds no stacking context to a plain box in any interaction', async ({
  page,
}) => {
  const plain = child('C', { zIndex: null, position: 'relative', x: 0, y: 0 })
  await openScene(
    page,
    buildScene([
      parent('A', { position: 'relative', zIndex: null, children: [plain] }),
    ]),
  )
  await box(page, 'A').hover({ position: { x: 5, y: 5 } })
  await expectNoStrayContext(page)
  await press(page, 'C', { x: 30, y: 30 }, { x: 150, y: 90 })
  await expect(page.getByText('stretched to fit')).toBeVisible()
  await expectNoStrayContext(page)
  await page.mouse.up()
  await expectNoStrayContext(page)
  await pull(page, 'nw', -20, -20)
  await expectNoStrayContext(page)
  await page.mouse.up()
  await box(page, 'A').focus()
  await pull(page, 'se', 40, 40)
  await expectNoStrayContext(page)
  await page.mouse.up()
  await expectNoStrayContext(page)
})

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`growth with motion set to ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await openScene(page, buildScene([parent('A', { children: [child('C')] })]))
    await box(page, 'C').focus()
    // Reads the size in the same task as the key press, before any time has passed.
    const drawn = await box(page, 'C').evaluate((element) => {
      const parentElement = element.closest('[data-kind="parent"]')!
      const press = () =>
        element.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            shiftKey: true,
            bubbles: true,
            cancelable: true,
          }),
        )
      for (let i = 0; i < 5; i++) press()
      const [animation] = parentElement.getAnimations()
      return {
        isAnimated: animation !== undefined,
        width: parentElement.getBoundingClientRect().width,
      }
    })
    expect(drawn.isAnimated).toBe(reducedMotion === 'no-preference')
    if (reducedMotion === 'reduce') expect(drawn.width).toBe(244)
  })
}

test('works by touch', async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  })
  const page = await context.newPage()
  await page.goto('./')
  const start = (await box(page, 'card').boundingBox())!
  const client = await context.newCDPSession(page)
  const touch = (type: string, x?: number, y?: number) =>
    client.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints: x === undefined ? [] : [{ x, y: y! }],
    })
  await touch('touchStart', start.x + 20, start.y + 200)
  for (const step of [5, 15, 30]) {
    await touch('touchMove', start.x + 20 + step, start.y + 200 + step)
  }
  await touch('touchEnd')
  await expect.poll(async () => (await readBox(page, 'card')).x).toBe(30)
  expect(await readSelected(page)).toBe('card')
  await context.close()
})

test('updates 40 boxes well within a frame', async ({ page }) => {
  const parents = Array.from({ length: 8 }, (_, index) =>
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
  )
  await openScene(page, buildScene(parents))
  await page.evaluate(() => {
    const times: number[] = []
    const request = window.requestAnimationFrame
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
  console.log(`median ${median.toFixed(1)} ms over ${times.length} updates`)
  expect(times.length).toBeGreaterThan(20)
  expect(median).toBeLessThanOrEqual(8)
})
