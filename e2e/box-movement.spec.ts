import { expect, test, type Page } from '@playwright/test'
import {
  child,
  parent,
  scene as buildScene,
} from '../tests/helpers/build-scene.ts'
import { expectedContexts } from '../tests/helpers/expected-contexts.ts'
import { findContexts } from '../tests/helpers/find-contexts.ts'
import { openScene, readSaved } from './helpers/saved-data.ts'
import {
  box,
  frame,
  drawnOffset,
  outline,
  press,
  pull,
  readBox,
  readSelected,
  sizeLabel,
  stage,
} from './helpers/stage-page.ts'

/** A point on Card that no other box covers. */
const cardCorner = { x: 20, y: 200 }
const handles = (page: Page) => page.locator('[data-handle]')

const readSize = async (page: Page, id: string) => {
  const { width, height } = await readBox(page, id)
  return [width, height]
}

/** Checks that nothing but the scene itself creates a stacking context. */
async function expectNoStrayContext(page: Page) {
  const { scene } = await readSaved(page)
  expect(await frame(page).evaluate(findContexts)).toEqual(
    expectedContexts(scene),
  )
}

/** Presses Shift and an arrow key five times, and reads the parent before any time has passed. */
function nudgeAndMeasure(page: Page, id: string) {
  return box(page, id).evaluate((element) => {
    const parentElement = element.closest('[data-kind="parent"]')!
    for (let i = 0; i < 5; i++) {
      element.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        }),
      )
    }
    return {
      animations: parentElement.getAnimations().length,
      width: parentElement.getBoundingClientRect().width,
    }
  })
}

test.describe('Box movement', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 840 })
    await page.goto('./')
    await expect(box(page, 'card')).toBeVisible()
  })

  test.describe('Selecting', () => {
    test('selects a box that is pressed, and gives it focus', async ({
      page,
    }) => {
      await press(page, 'card', cardCorner)
      await page.mouse.up()
      expect(await readSelected(page)).toBe('card')
      await expect(box(page, 'card')).toBeFocused()
    })

    test('selects a box that gets focus', async ({ page }) => {
      await stage(page).focus()
      await page.keyboard.press('Tab')
      expect(await readSelected(page)).toBe('header')
    })

    test('clears the selection with Escape, and keeps focus on the Stage', async ({
      page,
    }) => {
      await box(page, 'card').focus()
      await page.keyboard.press('Escape')
      expect(await readSelected(page)).toBeNull()
      await expect(stage(page)).toBeFocused()
      await expect(outline(page)).toHaveCount(0)
    })

    test('clears the selection when an empty place is pressed', async ({
      page,
    }) => {
      const area = (await stage(page).boundingBox())!
      await page.mouse.click(area.x + 800, area.y + 300)
      expect(await readSelected(page)).toBeNull()
    })

    for (const [id, place, distance] of [
      ['header', 'a box that holds still', 0],
      ['card', 'a box that scrolls', -100],
    ] as const) {
      test(`keeps the outline on ${place} while the Stage scrolls`, async ({
        page,
      }) => {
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
            return [
              start,
              read('[data-part="outline"]'),
              read(selector),
            ] as const
          },
          `[data-box="${id}"]`,
        )
        expect(outlineAfter).toEqual({ ...before, y: before.y + distance })
        expect(outlineAfter).toEqual(boxAfter)
      })
    }
  })

  test.describe('Dragging', () => {
    test('ignores a movement of less than 4px', async ({ page }) => {
      await press(page, 'card', cardCorner, { x: 3, y: 0 })
      await page.mouse.up()
      expect(await readBox(page, 'card')).toMatchObject({ x: 0, y: 110 })
    })

    test('moves a box with the pointer', async ({ page }) => {
      await press(page, 'card', cardCorner, { x: 50, y: 30 })
      await expect.poll(() => drawnOffset(page, 'card', 'left')).toBe('50px')
      await expect(page.locator('[data-moving]')).toHaveCount(1)
      await page.mouse.up()
      expect(await readBox(page, 'card')).toMatchObject({ x: 50, y: 140 })
      await expect(page.locator('[data-moving]')).toHaveCount(0)
    })

    test('leaves the box where it was released', async ({ page }) => {
      await press(page, 'card', cardCorner, { x: 50, y: 30 })
      await page.mouse.up()
      await page.mouse.move(900, 600)
      expect(await readBox(page, 'card')).toMatchObject({ x: 50, y: 140 })
    })

    test('stops at the edge of the canvas when dragged past it', async ({
      page,
    }) => {
      await press(page, 'card', cardCorner, { x: -290, y: 0 })
      await page.mouse.up()
      expect(await readBox(page, 'card')).toMatchObject({ x: -40, y: 110 })
    })

    test('keeps the box under the pointer when the Stage scrolls', async ({
      page,
    }) => {
      await press(page, 'card', cardCorner, { x: 10, y: 10 })
      await page.mouse.wheel(0, 100)
      await expect.poll(() => drawnOffset(page, 'card', 'top')).toBe('220px')
      await page.mouse.up()
      expect(await readBox(page, 'card')).toMatchObject({ x: 10, y: 220 })
    })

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
      await touch('touchStart', start.x + 20, start.y + 100)
      for (const step of [5, 15, 30]) {
        await touch('touchMove', start.x + 20 + step, start.y + 100 + step)
      }
      await touch('touchEnd')
      const zoom = Number(
        await page.locator('[data-part="frame"]').getAttribute('data-zoom'),
      )
      await expect
        .poll(async () => (await readBox(page, 'card')).x)
        .toBe(Math.round(30 / (zoom / 100)))
      expect(await readSelected(page)).toBe('card')
      await context.close()
    })
  })

  test.describe('Arrow keys', () => {
    test('moves a box by 4px, or by 20px with Shift', async ({ page }) => {
      await box(page, 'card').focus()
      for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Shift+ArrowDown')
      expect(await readBox(page, 'card')).toMatchObject({ x: 20, y: 130 })
      await expect(box(page, 'card')).toBeFocused()
    })

    test('keeps the Stage from scrolling', async ({ page }) => {
      await box(page, 'card').focus()
      await page.keyboard.press('Shift+ArrowDown')
      expect(await readBox(page, 'card')).toMatchObject({ y: 130 })
      expect(await stage(page).evaluate((element) => element.scrollTop)).toBe(0)
    })
  })

  test.describe('Static boxes', () => {
    const explanation = 'Section 2 is static, so left and top can’t move it'

    test('stays in place when dragged, and explains why', async ({ page }) => {
      const before = await box(page, 'section-2').boundingBox()
      await press(page, 'section-2', { x: 60, y: 60 }, { x: 40, y: 20 })
      await expect(page.getByText(explanation)).toBeVisible()
      await page.mouse.up()
      expect(await box(page, 'section-2').boundingBox()).toEqual(before)
    })

    test('explains itself when an arrow key is pressed', async ({ page }) => {
      await box(page, 'section-2').focus()
      await page.keyboard.press('ArrowRight')
      await expect(page.getByText(explanation)).toBeVisible()
    })

    test('becomes relative with the button in the message', async ({
      page,
    }) => {
      // Focus scrolls the box into view, so its place is read after that.
      await box(page, 'section-2').focus()
      const before = await box(page, 'section-2').boundingBox()
      await page.keyboard.press('ArrowRight')
      await page.getByRole('button', { name: 'Make it relative' }).click()
      await expect(page.getByText(explanation)).toBeHidden()
      expect(await readBox(page, 'section-2')).toMatchObject({
        position: 'relative',
        x: 0,
        y: 0,
      })
      expect(await box(page, 'section-2').boundingBox()).toEqual(before)
    })
  })

  test.describe('Resizing', () => {
    test.beforeEach(({ page }) => box(page, 'card').focus())

    test('puts a handle in the middle of each corner and edge', async ({
      page,
    }) => {
      // Measured from the top left corner of Card, which is 350 × 290.
      const card = (await box(page, 'card').boundingBox())!
      const middles = await handles(page).evaluateAll(
        (elements, origin) =>
          elements.map((element) => {
            const { x, y, width, height } = element.getBoundingClientRect()
            return [
              element.getAttribute('data-handle'),
              x + width / 2 - origin.x,
              y + height / 2 - origin.y,
            ]
          }),
        card,
      )
      expect(middles).toEqual([
        ['nw', 0, 0],
        ['n', 175, 0],
        ['ne', 350, 0],
        ['e', 350, 145],
        ['se', 350, 290],
        ['s', 175, 290],
        ['sw', 0, 290],
        ['w', 0, 145],
      ])
    })

    test('gives a static box three handles', async ({ page }) => {
      await box(page, 'section-1').focus()
      await expect(handles(page)).toHaveCount(3)
    })

    test('changes one side with an edge, and keeps focus', async ({ page }) => {
      await pull(page, 'e', { x: 47, y: 0 })
      await page.mouse.up()
      expect(await readSize(page, 'card')).toEqual([400, 290])
      await expect(box(page, 'card')).toBeFocused()
    })

    test('keeps the proportions with a corner', async ({ page }) => {
      await pull(page, 'se', { x: 70, y: 10 })
      await page.mouse.up()
      expect(await readSize(page, 'card')).toEqual([420, 348])
    })

    test('changes both sides freely with a corner and Shift', async ({
      page,
    }) => {
      await page.keyboard.down('Shift')
      await pull(page, 'se', { x: 70, y: 10 })
      await page.mouse.up()
      expect(await readSize(page, 'card')).toEqual([420, 300])
    })

    test('shows the size only while a handle is pulled', async ({ page }) => {
      await expect(sizeLabel(page)).toHaveCount(0)
      await pull(page, 'e', { x: 47, y: 0 })
      await expect(sizeLabel(page)).toHaveText('400 × 290')
      await page.mouse.up()
      await expect(sizeLabel(page)).toHaveCount(0)
    })

    test('says when both sides are equal', async ({ page }) => {
      await pull(page, 'e', { x: -53, y: 0 })
      await expect(sizeLabel(page)).toHaveText('290 × 290, square')
    })
  })

  test.describe('Growing parents', () => {
    const scene = buildScene([parent('A', { children: [child('C')] })])

    test('eases to the new size', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await openScene(page, scene)
      await box(page, 'C').focus()
      const { animations, width } = await nudgeAndMeasure(page, 'C')
      expect(animations).toBeGreaterThan(0)
      expect(width).toBeLessThan(244)
    })

    test('takes the new size at once when motion is reduced', async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await openScene(page, scene)
      await box(page, 'C').focus()
      expect(await nudgeAndMeasure(page, 'C')).toEqual({
        animations: 0,
        width: 244,
      })
    })
  })

  test.describe('Stacking contexts', () => {
    test.beforeEach(async ({ page }) => {
      const plain = { zIndex: null, position: 'relative' } as const
      const inner = child('C', { ...plain, x: 0, y: 0 })
      await openScene(
        page,
        buildScene([parent('A', { ...plain, children: [inner] })]),
      )
    })

    test('adds none to a plain box under the pointer', async ({ page }) => {
      await box(page, 'A').hover({ position: { x: 5, y: 5 } })
      await expectNoStrayContext(page)
    })

    test('adds none while a box moves and its parent grows', async ({
      page,
    }) => {
      await press(page, 'C', { x: 30, y: 30 }, { x: 150, y: 90 })
      await expect(page.getByText('stretched to fit')).toBeVisible()
      await expectNoStrayContext(page)
      await page.mouse.up()
      await expectNoStrayContext(page)
    })

    for (const [id, handle, distance] of [
      ['C', 'nw', -20],
      ['A', 'se', 40],
    ] as const) {
      test(`adds none while ${id} is resized`, async ({ page }) => {
        await box(page, id).focus()
        await pull(page, handle, { x: distance, y: distance })
        await expect(sizeLabel(page)).toBeVisible()
        await expectNoStrayContext(page)
        await page.mouse.up()
        await expectNoStrayContext(page)
      })
    }
  })
})
