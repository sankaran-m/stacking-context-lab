import { beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { child, parent, scene } from '../../../tests/helpers/build-scene.ts'
import { expectedContexts } from '../../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../../tests/helpers/find-contexts.ts'
import { findPlainEnglish } from '../../../tests/helpers/find-plain-english.ts'
import { findBox, options, positions } from '../../engine/scene.ts'
import { i18n } from '../../i18n/i18n.ts'
import { pseudoLanguage } from '../../i18n/pseudo.ts'
import { isMac } from '../../shell/shortcuts.ts'
import { cutOffMenu } from '../../scenes/cut-off-menu.ts'
import { select, undo } from '../../state/commands.ts'
import { setPosition, setZIndex } from '../../state/property-commands.ts'
import { store } from '../../state/store.ts'
import { getBox, getFrame, pressWithCtrl } from '../../test/interact.ts'
import { changeScene, renderApp } from '../../test/render-app.tsx'

const panel = page.getByRole('region', { name: 'Properties' })
const button = (name: string) => panel.getByRole('button', { name })
const field = (name: string) =>
  panel.getByRole('textbox', { name, exact: true })
const choice = (name: string) => panel.getByRole('combobox', { name })
const box = (name: string) => panel.getByRole('checkbox', { name })
const option = (name: string) => page.getByRole('option', { name, exact: true })
const readBox = (id: string) => findBox(store.get().scene, id)!.box
const readSelected = () => store.get().view.selected

/** The text of the panel in one line, as people read it. */
const readPanel = () =>
  (panel.element() as HTMLElement).innerText.replace(/\s+/g, ' ').trim()

async function retype(name: string, text: string) {
  await userEvent.clear(field(name))
  if (text) await userEvent.type(field(name), text)
}

describe('PropertiesPanel', () => {
  beforeEach(() => renderApp())

  describe('Stage', () => {
    it('explains the Stage and changes its display', async () => {
      select(null)
      await expect
        .poll(readPanel)
        .toBe(
          'Stage This is the page itself. Select a box to edit its CSS. display block flex With flex, z-index works even on static boxes.',
        )
      const flex = panel
        .getByRole('group', { name: 'Stage display' })
        .getByRole('button', { name: 'flex' })
      await flex.click()
      expect(store.get().scene.display).toBe('flex')
      await expect.element(flex).toHaveAttribute('aria-pressed', 'true')
    })
  })

  describe('Identity', () => {
    it('renames a box while typing, and shows its real name after that', async () => {
      await retype('Name', '')
      expect(readBox('modal').name).toBe('Untitled')
      await expect.element(field('Name')).toHaveValue('')
      await userEvent.keyboard('{Enter}')
      await expect.element(field('Name')).toHaveValue('Untitled')
      await retype('Name', '  Dialog ')
      await userEvent.tab()
      await expect.element(field('Name')).toHaveValue('Dialog')
      expect(getBox('modal').innerText).toContain('Dialog')
    })

    it('takes back a name with one undo, also while typing', async () => {
      await field('Name').fill('Nav')
      await pressWithCtrl('z')
      expect(readBox('modal').name).toBe('Modal')
      await expect.element(field('Name')).toHaveValue('Modal')
    })

    it('types a bracket in the name', async () => {
      const { boxes } = store.get().scene
      await userEvent.type(field('Name'), '[[')
      expect(readBox('modal').name).toBe('Modal[')
      expect(store.get().scene.boxes.map(({ id }) => id)).toEqual(
        boxes.map(({ id }) => id),
      )
    })

    it('moves a box out to the Stage, where it was', async () => {
      const before = getBox('modal').getBoundingClientRect()
      await choice('Parent').click()
      await option('Stage').click()
      expect(findBox(store.get().scene, 'modal')!.parent).toBeNull()
      expect(getBox('modal').getBoundingClientRect()).toEqual(before)
    })

    it('offers the Stage and every other box as a parent', async () => {
      select('header')
      await choice('Parent').click()
      await expect.element(option('Stage')).toBeVisible()
      const names = page
        .getByRole('option')
        .elements()
        .map((element) => element.textContent)
      expect(names).toEqual(['Stage', 'Card', 'Section 1', 'Section 2'])
      await option('Section 1').click()
      expect(findBox(store.get().scene, 'header')!.parent?.id).toBe('section-1')
    })

    it('counts the children of a box that cannot move into another', async () => {
      select('card')
      await expect.poll(readPanel).toContain('On the Stage, with 1 child')
      await expect.element(choice('Parent')).not.toBeInTheDocument()
    })

    it('reorders, and disables the button at the end of the list', async () => {
      select('header')
      const earlier = button('Move Header earlier in the DOM')
      const later = button('Move Header later in the DOM')
      await expect.element(earlier).toHaveAttribute('aria-disabled', 'true')
      await later.click()
      await later.click()
      await later.click()
      expect(store.get().scene.boxes.at(-1)!.id).toBe('header')
      await expect.element(later).toHaveAttribute('aria-disabled', 'true')
      await expect.element(earlier).toHaveAttribute('aria-disabled', 'false')
    })

    it('duplicates and deletes, and goes on with the parent', async () => {
      await button('Duplicate Modal').click()
      expect(readBox(readSelected()!).name).toBe('Modal copy')
      await button('Delete Modal copy').click()
      expect(readSelected()).toBe('card')
      await expect.element(button('Delete Card')).toHaveFocus()
    })

    it('names the shortcut in the tooltip, with the keys of this device', async () => {
      await button('Duplicate Modal').hover()
      const keys = isMac ? '⌘ D' : 'Ctrl D'
      await expect.element(page.getByText(`Duplicate${keys}`)).toBeVisible()
    })

    it('changes the color', async () => {
      await panel.getByRole('radio', { name: 'teal' }).click()
      expect(readBox('modal').color).toBe('teal')
      expect(getBox('modal').dataset.color).toBe('teal')
    })
  })

  describe('Stacking', () => {
    it('changes the position with the keyboard', async () => {
      select('header')
      choice('position').element().focus()
      await userEvent.keyboard('{Enter}')
      await expect.element(option('fixed')).toBeVisible()
      await userEvent.keyboard('{ArrowDown}{Enter}')
      expect(readBox('header').position).toBe('sticky')
    })

    it('keeps a minus until a number follows it', async () => {
      select('card')
      await retype('z-index', '-')
      expect(readBox('card').zIndex).toBeNull()
      await expect.element(field('z-index')).toHaveValue('-')
      await userEvent.type(field('z-index'), '1')
      expect(readBox('card').zIndex).toBe(-1)
    })

    it('limits z-index, and shows what the browser really stores', async () => {
      await retype('z-index', '99999999999')
      expect(readBox('modal').zIndex).toBe(2147483647)
      await userEvent.keyboard('{Enter}')
      await expect.element(field('z-index')).toHaveValue('2147483647')
    })

    it('takes back a z-index while typing, for good', async () => {
      await field('z-index').fill('5')
      await pressWithCtrl('z')
      await expect.element(field('z-index')).toHaveValue('9999')
      await userEvent.tab()
      expect(readBox('modal').zIndex).toBe(9999)
    })

    it('turns auto on and off', async () => {
      select('header')
      await box('auto').click()
      expect(readBox('header').zIndex).toBeNull()
      await expect.element(field('z-index')).toHaveValue('')
      await box('auto').click()
      await expect.element(field('z-index')).toHaveValue('10')
    })

    it('reads out the note with the field', async () => {
      const note = 'Card is a stacking context, so 9999 only counts inside it.'
      await expect.element(field('z-index')).toHaveAccessibleDescription(note)
      select('section-1')
      setZIndex('section-1', 3)
      await expect
        .element(field('z-index'))
        .toHaveAccessibleDescription(
          'z-index has no effect on a static box. Change its position, or set the Stage to display: flex.',
        )
    })

    it('opens a box in the top layer, and says what that means', async () => {
      const topLayer = panel.getByRole('group', { name: 'Top layer' })
      const open = (name: string) =>
        topLayer.getByRole('button', { name }).click()
      expect(readPanel()).not.toContain('in the top layer')
      await open('dialog')
      expect(readBox('modal').topLayer).toBe('dialog')
      expect(readPanel()).toContain(
        'In front of everything on the page. The rest of the page can’t be used until the dialog closes.',
      )
      expect(readPanel()).toContain(
        'z-index has no effect in the top layer. The box that opened last is in front.',
      )
      expect(readPanel()).toContain(
        'A box in the top layer is positioned from the viewport.',
      )
      await expect.element(choice('position')).toBeDisabled()
      await open('popover')
      expect(readPanel()).toContain(
        'In front of everything on the page. The rest of the page can still be used.',
      )
      await open('Off')
      expect(readBox('modal').topLayer).toBeNull()
      await expect.element(choice('position')).toBeEnabled()
      expect(store.get().history.past).toHaveLength(3)
      select('card')
      await expect.element(topLayer).toBeVisible()
    })

    it('offers the options of a top-level box, open when one is on', async () => {
      const more = button('Other ways to create a stacking context')
      await expect.element(more).not.toBeInTheDocument()
      select('card')
      await expect.element(more).toHaveAttribute('aria-expanded', 'false')
      await more.click()
      await box('transform').click()
      expect(readBox('card')).toHaveProperty('options.transform', true)
      expect(getComputedStyle(getBox('card')).transform).not.toBe('none')
      select('header')
      await expect.element(more).toHaveAttribute('aria-expanded', 'false')
      select('card')
      await expect.element(more).toHaveAttribute('aria-expanded', 'true')
    })
  })

  describe('Layout', () => {
    const fieldNames = () =>
      panel
        .getByRole('textbox')
        .elements()
        .slice(2)
        .map((input) => (input as HTMLInputElement).labels![0]!.innerText)

    it('names the fields after the CSS of a sticky box', async () => {
      select('card')
      setPosition('card', 'sticky')
      await expect
        .poll(fieldNames)
        .toEqual(['margin-x', 'margin-y', 'width', 'height', 'top'])
      expect(readPanel()).toContain(
        'top sets where the box sticks. Dragging the box changes its margins.',
      )
      await retype('top', '50{Tab}')
      expect(getBox('card').style.top).toBe('50px')
    })

    it('disables the offsets of a static box', async () => {
      select('section-1')
      await expect.element(field('left')).toBeDisabled()
      await expect.element(field('top')).toBeDisabled()
      await expect.element(field('width')).toBeEnabled()
      expect(readPanel()).toContain(
        'left and top have no effect on a static box.',
      )
    })

    it('applies a size when it is done, within its limits', async () => {
      select('card')
      await retype('width', '5000')
      expect(readBox('card').width).toBe(350)
      await userEvent.keyboard('{Enter}')
      expect(readBox('card').width).toBe(1200)
      await expect.element(field('width')).toHaveValue('1200')
    })

    it('leaves the height alone when the field is cleared', async () => {
      select('card')
      const { height } = readBox('card')
      await retype('height', '')
      await userEvent.tab()
      expect(readBox('card').height).toBe(height)
      await expect.element(field('height')).toHaveValue(String(height))
    })

    it('applies a typed offset to its own box when another one is pressed', async () => {
      await retype('left', '100')
      await userEvent.click(getBox('card'), { position: { x: 20, y: 200 } })
      expect(readBox('modal').x).toBe(100)
      expect(readBox('card').x).toBe(0)
      expect(readSelected()).toBe('card')
    })

    it('changes the display of a box with children', async () => {
      select('card')
      await panel.getByRole('button', { name: 'flex' }).click()
      expect(readBox('card')).toHaveProperty('display', 'flex')
      select('modal')
      const display = panel.getByRole('group', { name: 'Display' })
      await expect.element(display).not.toBeInTheDocument()
    })

    it('cuts off the content of a box, and names what is not affected', async () => {
      await renderApp({ scene: cutOffMenu.scene })
      const [panelId, menuId, photoId] = [
        'cut-off-menu.panel',
        'cut-off-menu.menu',
        'cut-off-menu.photo',
      ] as const
      select(panelId)
      await expect
        .poll(readPanel)
        .toContain(
          'Cuts off everything outside Panel, so Panel doesn’t grow. This doesn’t create a stacking context.',
        )
      expect(readPanel()).not.toContain('cut off, because')
      setPosition(menuId, 'fixed')
      await expect
        .poll(readPanel)
        .toContain(
          'Menu isn’t cut off, because it isn’t positioned from Panel.',
        )
      setPosition(photoId, 'fixed')
      await expect
        .poll(readPanel)
        .toContain(
          'Photo and Menu aren’t cut off, because they aren’t positioned from Panel.',
        )
      const overflow = panel.getByRole('group', { name: 'overflow' })
      await overflow.getByRole('button', { name: 'visible' }).click()
      expect(readBox(panelId)).toHaveProperty('clip', false)
      expect(readPanel()).not.toContain('Cuts off')
      await overflow.getByRole('button', { name: 'clip' }).click()
      expect(readBox(panelId)).toHaveProperty('clip', true)
      select(menuId)
      await expect.element(overflow).not.toBeInTheDocument()
    })

    it('offers to keep the size of a stretched parent', async () => {
      const children = [child('Child 1', { x: 122 })]
      changeScene(scene([parent('A', { children })]))
      select('A')
      const note = 'Stretched to 250 × 200 to fit its children.'
      await expect.poll(readPanel).toContain(note)
      const place = getBox('Child 1').getBoundingClientRect()
      await button('Keep this size').click()
      expect(readBox('A')).toMatchObject({ width: 250, height: 200 })
      expect(getBox('Child 1').getBoundingClientRect()).toEqual(place)
      expect(readPanel()).not.toContain('Stretched')
      undo()
      await expect.poll(readPanel).toContain(note)
    })
  })

  describe('Stacking contexts', () => {
    it('leaves them to the values of the boxes, for every field', async () => {
      select('card')
      const check = () =>
        expect(findContexts(getFrame())).toEqual(
          expectedContexts(store.get().scene),
        )
      await button('Other ways to create a stacking context').click()
      for (const name of options) {
        await box(name).click()
        check()
        await box(name).click()
        check()
      }
      for (const position of positions) {
        setPosition('card', position)
        check()
        await box('auto').click()
        check()
      }
    })
  })

  it.each([
    ['the Stage', null, {}],
    ['a static box', 'section-1', {}],
    ['a sticky box with options', 'card', { position: 'sticky' }],
  ] as const)(
    'takes every text for %s from the catalogue',
    async (_, id, change) => {
      if (id && 'position' in change) setPosition(id, change.position)
      select(id)
      const more = button('Other ways to create a stacking context')
      if (id) await more.click()
      await i18n.changeLanguage(pseudoLanguage)
      await expect.element(page.getByRole('tree')).toBeVisible()
      expect(findPlainEnglish()).toEqual([])
    },
  )
})
