import { expect, test } from '@playwright/test'
import { openScene } from './helpers/saved-data.ts'
import { portaledTooltip } from '../src/scenes/portaled-tooltip.ts'
import { box } from './helpers/stage-page.ts'

test.describe('Portal', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('solves the portal scene, persists across reload, and supports undo', async ({
    page,
  }) => {
    await openScene(page, portaledTooltip.scene)
    const tooltip = box(page, 'portaled-tooltip.tooltip')
    await expect(tooltip).toBeVisible()
    const cutOff = page.getByRole('heading', {
      name: 'Cut off by Card',
      exact: true,
    })
    const covered = page.getByRole('heading', {
      name: 'Covered by Header',
      exact: true,
    })
    await expect(cutOff).toBeVisible()

    const portalOn = page
      .getByRole('group', { name: 'Portal' })
      .getByRole('button', { name: 'On' })
    const solved = page.getByText('Solved', { exact: true })
    await portalOn.click()
    await expect(solved).toBeVisible()
    await expect(covered).toBeVisible()

    await page.reload()
    await expect(solved).toBeVisible()
    await expect(portalOn).toHaveAttribute('aria-pressed', 'true')

    await page
      .getByRole('group', { name: 'Portal' })
      .getByRole('button', { name: 'Off' })
      .click()
    await expect(cutOff).toBeVisible()
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(solved).toBeVisible()
  })
})
