import type { Page } from '@playwright/test'
import { findBox } from '../../src/engine/scene.ts'
import { readSaved } from './saved-data.ts'

export interface Point {
  x: number
  y: number
}

export const box = (page: Page, id: string) =>
  page.locator(`[data-box="${id}"]`)
export const outline = (page: Page) => page.locator('[data-part="outline"]')
export const stage = (page: Page) =>
  page.getByRole('region', { name: /^Stage/ })
export const frame = (page: Page) => page.locator('[data-part="frame"]')
export const canvas = (page: Page) => page.locator('[data-part="canvas"]')
export const sizeLabel = (page: Page) => page.locator('[data-part="size"]')

/** An offset as it is drawn, also in the middle of a drag. */
export const drawnOffset = (page: Page, id: string, side: 'left' | 'top') =>
  box(page, id).evaluate((element, name) => element.style[name], side)

/** A box as it is saved, which is how the app knows it when nothing is being dragged. */
export const readBox = async (page: Page, id: string) =>
  findBox((await readSaved(page)).scene, id)!.box

export const readSelected = async (page: Page) =>
  (await readSaved(page)).view.selected

/** Presses at a point inside a box and moves by a distance, without releasing. */
export async function press(
  page: Page,
  id: string,
  at: Point,
  by: Point = { x: 0, y: 0 },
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

/** Presses the middle of a resize handle and moves by a distance, without releasing. */
export async function pull(page: Page, handle: string, by: Point) {
  const area = (await page.locator(`[data-handle="${handle}"]`).boundingBox())!
  const middle = { x: area.x + area.width / 2, y: area.y + area.height / 2 }
  await page.mouse.move(middle.x, middle.y)
  await page.mouse.down()
  await page.mouse.move(middle.x + by.x, middle.y + by.y, { steps: 4 })
}
