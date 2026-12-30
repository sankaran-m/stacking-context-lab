import { beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { store } from '../state/store.ts'
import { focus, getBox } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'

const toolbar = page.getByRole('toolbar', { name: 'Stage tools' })
const addBox = toolbar.getByRole('button', { name: 'Add a box' })
const addChild = toolbar.getByRole('button', { name: /^Add a child/ })
const rect = (element: Element) => element.getBoundingClientRect()
const countBoxes = () => store.get().scene.boxes.length

describe('StageToolbar', () => {
  describe('Nothing selected', () => {
    beforeEach(() => renderApp({ view: { selected: null } }))

    it('disables "Child" and says why', async () => {
      await expect.element(addChild).toHaveAttribute('aria-disabled', 'true')
      await expect
        .element(addChild)
        .toHaveAttribute('aria-description', 'Select a box first')
      await addChild.hover({ force: true })
      await expect.element(page.getByText('Select a box first')).toBeVisible()
    })

    it('ignores "Child"', async () => {
      await addChild.click({ force: true })
      expect(store.get().scene).toBe(zIndexTrap.scene)
    })

    it('enables "Child" for a box that was just added', async () => {
      await addBox.click()
      await expect.element(addChild).toBeEnabled()
      await expect
        .element(addChild)
        .toHaveAccessibleName('Add a child to Box A')
    })
  })

  describe('Something selected', () => {
    it.each([
      ['the selected box', 'header', 'Add a child to Header'],
      ['the parent of a selected child', 'modal', 'Add a child to Card'],
    ])('names %s', async (_, selected, name) => {
      await renderApp({ view: { selected } })
      await expect.element(addChild).toHaveAccessibleName(name)
      await expect.element(addChild).not.toHaveAttribute('aria-description')
      await addChild.hover()
      await expect.element(page.getByText(name)).toBeVisible()
    })

    it('adds with the keyboard, and keeps focus on the button', async () => {
      await renderApp()
      focus(addBox)
      await userEvent.keyboard('{Enter}{Enter}')
      expect(countBoxes()).toBe(6)
      await expect.element(addBox).toHaveFocus()
      await userEvent.keyboard('{ArrowRight}{Enter}')
      expect(store.get().scene.boxes.at(-1)!.children).toHaveLength(1)
      await expect.element(addChild).toHaveFocus()
    })
  })

  describe('Place', () => {
    it.each([
      [1440, 16, true],
      [1240, 16, false],
      [800, 10, false],
      [390, 10, false],
    ])(
      'stands in the middle of the Stage at %spx, %spx from the bottom',
      async (width, distance, hasWords) => {
        await renderApp({ width })
        const stage = rect(page.getByRole('main').element())
        const { left, right, bottom } = rect(toolbar.element())
        expect(stage.bottom - bottom).toBe(distance)
        expect((left + right) / 2).toBeCloseTo((stage.left + stage.right) / 2)
        const words = page.getByText('Child', { exact: true }).element()
        expect(words.checkVisibility()).toBe(hasWords)
      },
    )
  })

  it('comes after the boxes with Tab, as one stop', async () => {
    await renderApp()
    getBox('section-2').focus()
    await userEvent.tab()
    await expect.element(addBox).toHaveFocus()
    await userEvent.tab()
    expect(toolbar.element().contains(document.activeElement)).toBe(false)
  })
})
