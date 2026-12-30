import { expect, test, type Page } from '@playwright/test'
import {
  child,
  parent,
  scene as buildScene,
} from '../src/engine/__tests__/build-scene.ts'
import type { Scene } from '../src/engine/scene.ts'
import { zIndexTrap } from '../src/scenes/z-index-trap.ts'
import { expectedContexts } from '../src/stage/__tests__/expected-contexts.ts'
import { findContexts } from '../src/stage/__tests__/find-contexts.ts'

const readContexts = (page: Page) =>
  page.locator('[data-part="canvas"]').evaluate(findContexts)

const loadScene = (page: Page, scene: Scene) =>
  page.evaluate((next) => window.testStore!.set({ scene: next }), scene)

test('the wheel scrolls the Stage, even over a box that holds still', async ({
  page,
}) => {
  await page.goto('./')
  const stage = page.getByRole('region', { name: /^Stage/ })
  const scrollTop = () => stage.evaluate((element) => element.scrollTop)
  const { x, y } = (await stage.boundingBox())!
  await page.mouse.move(x + 200, y + 60)
  await page.mouse.wheel(0, 120)
  await expect.poll(scrollTop).toBe(120)
  await page.mouse.move(x + 200, y + 500)
  await page.mouse.wheel(0, 120)
  await expect.poll(scrollTop).toBe(240)
  expect(await readContexts(page)).toEqual(expectedContexts(zIndexTrap.scene))
})

test('a loaded scene has only the stacking contexts it asks for', async ({
  page,
}) => {
  const scene = buildScene(
    [
      parent('A', { position: 'static', zIndex: 5, options: ['filter'] }),
      parent('B', {
        position: 'relative',
        zIndex: null,
        children: [child('C', { position: 'sticky', zIndex: null })],
      }),
    ],
    'flex',
  )
  await page.goto('./')
  await loadScene(page, scene)
  await expect(page.getByRole('group', { name: /^C, sticky/ })).toBeVisible()
  expect(await readContexts(page)).toEqual(expectedContexts(scene))
})
