import { expect, test } from '@playwright/test'
import {
  child,
  parent,
  scene as buildScene,
} from '../tests/helpers/build-scene.ts'
import { expectedContexts } from '../tests/helpers/expected-contexts.ts'
import { findContexts } from '../tests/helpers/find-contexts.ts'
import { openScene } from './helpers/saved-data.ts'
import { canvas, stage } from './helpers/stage-page.ts'

test.describe('Stage', () => {
  for (const [place, y] of [
    ['a box that holds still', 60],
    ['a box that scrolls', 500],
  ] as const) {
    test(`scrolls with the wheel over ${place}`, async ({ page }) => {
      await page.goto('./')
      const area = (await stage(page).boundingBox())!
      await page.mouse.move(area.x + 200, area.y + y)
      await page.mouse.wheel(0, 120)
      await expect
        .poll(() => stage(page).evaluate((element) => element.scrollTop))
        .toBe(120)
    })
  }

  test('creates only the stacking contexts a scene asks for', async ({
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
    await openScene(page, scene)
    await expect(page.getByRole('group', { name: /^C, sticky/ })).toBeVisible()
    expect(await canvas(page).evaluate(findContexts)).toEqual(
      expectedContexts(scene),
    )
  })
})
