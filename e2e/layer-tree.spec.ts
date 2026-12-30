import { expect, test, type Page } from '@playwright/test'
import { readSaved } from './helpers/saved-data.ts'
import { box, readBox, readSelected } from './helpers/stage-page.ts'

const row = (page: Page, id: string) => page.locator(`[data-layer="${id}"]`)
const stageRow = ''
const message = (page: Page, text: string) =>
  page.getByRole('region', { name: 'Messages' }).getByText(text)

/** The names in DOM order, such as "Card(Modal) Header". */
async function readOrder(page: Page) {
  const { boxes } = (await readSaved(page)).scene
  return boxes
    .map(({ name, children }) =>
      children.length > 0
        ? `${name}(${children.map((child) => child.name).join(' ')})`
        : name,
    )
    .join(' ')
}

/** Holds a row over another one, at a height from 0 at its top to 1, without letting go. */
async function dragOver(page: Page, id: string, over: string, height: number) {
  await row(page, id).hover()
  await page.mouse.down()
  const target = (await row(page, over).boundingBox())!
  const at = { x: target.x + 90, y: target.y + target.height * height }
  await page.mouse.move(at.x, at.y, { steps: 5 })
  // The browser reports the place of a drag only while the pointer moves.
  await page.mouse.move(at.x + 2, at.y)
}

test.describe('Layer tree', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./')
    await expect(box(page, 'card')).toBeVisible()
  })

  test.describe('Dragging', () => {
    for (const { id, over, height, line, order } of [
      {
        id: 'section-2',
        over: 'section-1',
        height: 0.5,
        line: 'inside',
        order: 'Header Card(Modal) Section 1(Section 2)',
      },
      {
        id: 'section-2',
        over: 'header',
        height: 0.1,
        line: 'before',
        order: 'Section 2 Header Card(Modal) Section 1',
      },
      {
        id: 'header',
        over: 'section-1',
        height: 0.9,
        line: 'after',
        order: 'Card(Modal) Section 1 Header Section 2',
      },
      {
        id: 'header',
        over: 'modal',
        height: 0.2,
        line: 'before',
        order: 'Card(Header Modal) Section 1 Section 2',
      },
      {
        id: 'card',
        over: 'header',
        height: 0.4,
        line: 'before',
        order: 'Card(Modal) Header Section 1 Section 2',
      },
      {
        id: 'header',
        over: stageRow,
        height: 0.5,
        line: 'inside',
        order: 'Card(Modal) Section 1 Section 2 Header',
      },
    ]) {
      test(`drops ${id} ${line} ${over || 'the Stage'}`, async ({ page }) => {
        await dragOver(page, id, over, height)
        await expect(row(page, over)).toHaveAttribute('data-drop', line)
        await page.mouse.up()
        await expect(page.locator('[data-drop]')).toHaveCount(0)
        expect(await readOrder(page)).toBe(order)
        expect(await readSelected(page)).toBe(id)
      })
    }

    test('shows a drop after an open box under its last child', async ({
      page,
    }) => {
      await dragOver(page, 'header', 'card', 0.9)
      await expect(row(page, 'modal')).toHaveAttribute(
        'data-drop',
        'afterParent',
      )
      await page.mouse.up()
      expect(await readOrder(page)).toBe(
        'Card(Modal) Header Section 1 Section 2',
      )
    })

    test('offers no place for a box with children among other children', async ({
      page,
    }) => {
      await dragOver(page, 'card', 'modal', 0.5)
      await expect(page.locator('[data-drop]')).toHaveCount(0)
      await page.mouse.up()
      expect(await readOrder(page)).toBe(
        'Header Card(Modal) Section 1 Section 2',
      )
    })

    test('changes nothing when the drag is cancelled with Escape', async ({
      page,
    }) => {
      await dragOver(page, 'header', 'section-1', 0.5)
      await page.keyboard.press('Escape')
      await expect(page.locator('[data-dragged]')).toHaveCount(0)
      await page.mouse.up()
      expect(await readOrder(page)).toBe(
        'Header Card(Modal) Section 1 Section 2',
      )
    })
  })

  test('moves Modal out to the Stage without moving it on screen', async ({
    page,
  }) => {
    const before = await box(page, 'modal').boundingBox()
    await dragOver(page, 'modal', stageRow, 0.5)
    await page.mouse.up()
    expect(await readOrder(page)).toBe('Header Card Section 1 Section 2 Modal')
    expect(await box(page, 'modal').boundingBox()).toEqual(before)
    const moved = message(page, 'Modal moved to the Stage')
    await expect(moved).toBeVisible()
    await page
      .getByRole('region', { name: 'Messages' })
      .getByRole('button', { name: 'Undo' })
      .click()
    await expect(moved).toBeHidden()
    expect(await readOrder(page)).toBe('Header Card(Modal) Section 1 Section 2')
  })

  test('keeps the solid color of a box that was moved out', async ({
    page,
  }) => {
    const fill = () =>
      box(page, 'modal').evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      )
    const before = await fill()
    await dragOver(page, 'modal', stageRow, 0.5)
    await page.mouse.up()
    expect(await fill()).toBe(before)
    await page.reload()
    await expect(box(page, 'modal')).toBeVisible()
    expect(await fill()).toBe(before)
  })

  test('is still folded after a reload', async ({ page }) => {
    await page.getByRole('button', { name: 'Collapse Card' }).click()
    await page.reload()
    await expect(row(page, 'card')).toHaveAttribute('aria-expanded', 'false')
    await expect(row(page, 'modal')).toHaveCount(0)
  })

  test('types a full name without losing focus', async ({ page }) => {
    await row(page, 'header').dblclick()
    await page.keyboard.type('Main navigation', { delay: 10 })
    await page.keyboard.press('Enter')
    expect((await readBox(page, 'header')).name).toBe('Main navigation')
    await expect(row(page, 'header')).toBeFocused()
  })

  test('describes the starting scene to screen readers', async ({ page }) => {
    await expect(page.getByRole('tree')).toMatchAriaSnapshot(`
      - tree "Layers, in DOM order":
        - treeitem "Stage block" [level=1]
        - treeitem "Header, fixed, z-index 10, stacking context" [level=2]
        - treeitem "Card, relative, z-index 1, stacking context" [expanded] [level=2]
        - treeitem "Modal, fixed, z-index 9999, stacking context, trapped in Card" [level=3] [selected]
        - treeitem "Section 1, static, z-index auto" [level=2]
        - treeitem "Section 2, static, z-index auto" [level=2]
    `)
  })
})
