import { beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { expectedContexts } from '../../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../../tests/helpers/find-contexts.ts'
import { findPlainEnglish } from '../../../tests/helpers/find-plain-english.ts'
import {
  changeBox,
  findBox,
  positions,
  type ChildBox,
} from '../../engine/scene.ts'
import { i18n } from '../../i18n/i18n.ts'
import { pseudoLanguage } from '../../i18n/pseudo.ts'
import { sceneFiles } from '../../scenes/scene-files.ts'
import { zIndexTrap } from '../../scenes/z-index-trap.ts'
import { commit, select, undo } from '../../state/commands.ts'
import { store } from '../../state/store.ts'
import { getBox, getFrame, pressWithCtrl } from '../../test/interact.ts'
import { changeScene, renderApp } from '../../test/render-app.tsx'

const start = zIndexTrap.scene
const tree = page.getByRole('tree', { name: 'Layers, in DOM order' })
const getRow = (id: string) =>
  document.querySelector<HTMLElement>(`[data-layer="${id}"]`)!
const rows = () => [...document.querySelectorAll<HTMLElement>('[data-layer]')]
const rowTexts = () =>
  rows().map((row) => row.innerText.replace(/\s+/g, ' ').trim())
const readBox = (id: string) => findBox(store.get().scene, id)!.box
const readSelected = () => store.get().view.selected
const nameField = page.getByRole('textbox', { name: 'Layer name' })

const change = (id: string, values: Partial<ChildBox>) =>
  commit(changeBox(store.get().scene, id, values))

/** Moves focus to a row the way a click does, without the pointer. */
function focusRow(id: string) {
  select(id)
  getRow(id).focus()
}

async function press(...keys: string[]) {
  for (const key of keys) await userEvent.keyboard(key)
}

describe('LayersPanel', () => {
  beforeEach(() => renderApp())

  describe('Rows', () => {
    it('lists the starting scene', () => {
      expect(rowTexts()).toEqual([
        'Stage block',
        'Header fixed 10',
        'Card relative 1',
        'Modal fixed 9999',
        'Section 1 static',
        'Section 2 static',
      ])
    })

    it.each([
      ['card', { zIndex: null }, 'Card relative auto'],
      ['section-1', { zIndex: 5 }, 'Section 1 static 5'],
    ])(
      'shows the values of %s after a change',
      async (id, values, expected) => {
        change(id, values)
        await expect.poll(rowTexts).toContain(expected)
      },
    )

    it('marks stacking contexts and the trapped box', () => {
      const marks = (id: string) => getRow(id).querySelectorAll('svg').length
      // A fold arrow and "Add a child" on boxes of the Stage, and a lock on Modal.
      expect(marks('header')).toBe(2)
      expect(marks('card')).toBe(3)
      expect(marks('modal')).toBe(2)
      expect(marks('section-1')).toBe(1)
      expect(getRow('modal').dataset.rail).toBe('context')
    })

    it('shows a dialog in its parent, without a lock', async () => {
      change('modal', { topLayer: 'dialog' })
      await expect.poll(rowTexts).toContain('Modal fixed top layer')
      expect(getRow('modal').querySelectorAll('svg')).toHaveLength(1)
      expect(getRow('modal').dataset.rail).toBe('context')
      expect(getRow('modal').getAttribute('aria-level')).toBe('3')
    })

    it.each([1440, 1240, 961])(
      'shows every name and level in full at %spx',
      async (width) => {
        for (const file of sceneFiles) {
          await renderApp({ scene: file.scene, width })
          const cut = [
            ...document.querySelectorAll<HTMLElement>('[data-layer] span'),
          ].filter((span) => span.scrollWidth > span.clientWidth)
          // The position is allowed to give way, and a fold arrow is not text.
          const allowed = ['', ...positions] as string[]
          const texts = cut
            .map((span) => span.innerText.trim())
            .filter((text) => !allowed.includes(text))
          expect(texts, file.scene.file).toEqual([])
        }
      },
    )

    it('shortens the position before a long name, and never the level', async () => {
      await renderApp({ width: 1240 })
      change('modal', {
        name: 'A name that is far too long',
        zIndex: 99999,
      })
      const row = getRow('modal')
      await expect.poll(() => row.innerText).toMatch(/99999/)
      const widths = [...row.querySelectorAll<HTMLElement>('span')]
        .filter((span) => /^(A name|fixed$|99999$)/.test(span.innerText))
        .map((span) => [
          span.clientWidth > 20,
          span.scrollWidth > span.clientWidth,
        ])
      expect(widths).toEqual([
        [true, true],
        [true, true],
        [true, false],
      ])
    })

    it('takes the lock and the rail away when Card has no z-index', async () => {
      change('card', { zIndex: null })
      await expect.poll(() => getRow('modal').dataset.rail).toBe('plain')
      expect(getRow('modal').querySelectorAll('svg')).toHaveLength(1)
    })

    it('tells screen readers the level, the state and everything it shows', () => {
      const read = (id: string) => {
        const row = getRow(id)
        const of = (name: string) => row.getAttribute(`aria-${name}`)
        return [
          of('label') ?? row.innerText.split('\n')[0],
          of('level'),
          of('expanded'),
          of('selected'),
          `${of('posinset')}/${of('setsize')}`,
        ]
      }
      expect(['', 'header', 'card', 'modal'].map(read)).toEqual([
        ['Stage', '1', null, 'false', '1/1'],
        [
          'Header, fixed, z-index 10, stacking context',
          '2',
          null,
          'false',
          '1/4',
        ],
        [
          'Card, relative, z-index 1, stacking context',
          '2',
          'true',
          'false',
          '2/4',
        ],
        [
          'Modal, fixed, z-index 9999, stacking context, trapped in Card',
          '3',
          null,
          'true',
          '1/1',
        ],
      ])
    })

    it('takes every text from the catalogue', async () => {
      await i18n.changeLanguage(pseudoLanguage)
      await expect.element(page.getByRole('tree')).toBeVisible()
      expect(findPlainEnglish()).toEqual([])
    })
  })

  describe('Keyboard', () => {
    it('walks from Card to its child, back, and out to the Stage', async () => {
      focusRow('card')
      const seen: (string | null)[] = []
      for (const key of ['Right', 'Left', 'Left', 'Left']) {
        await press(`{Arrow${key}}`)
        seen.push(readSelected())
        expect(document.activeElement).toBe(getRow(readSelected() ?? ''))
      }
      expect(seen).toEqual(['modal', 'card', 'card', null])
      expect(rowTexts()).toHaveLength(5)
    })

    it('has one Tab stop, which is the selected row', async () => {
      focusRow('modal')
      expect(rows().filter((row) => row.tabIndex === 0)).toEqual([
        getRow('modal'),
      ])
      await userEvent.tab()
      expect(tree.element().contains(document.activeElement)).toBe(false)
    })

    it('leaves arrow keys with Ctrl to the browser', async () => {
      focusRow('card')
      await pressWithCtrl('{ArrowDown}')
      expect(readSelected()).toBe('card')
    })

    it('deletes the box and goes on with the next row', async () => {
      focusRow('section-1')
      await press('{Delete}')
      expect(readSelected()).toBe('section-2')
      expect(document.activeElement).toBe(getRow('section-2'))
    })

    it('reorders with ] and keeps focus on the row', async () => {
      focusRow('header')
      await press(']', ']')
      expect(rowTexts().indexOf('Header fixed 10')).toBe(4)
      expect(document.activeElement).toBe(getRow('header'))
    })

    it('goes on with the copy after Ctrl D', async () => {
      focusRow('header')
      await pressWithCtrl('d')
      const copy = readSelected()!
      expect(readBox(copy).name).toBe('Header copy')
      expect(document.activeElement).toBe(getRow(copy))
    })

    it('goes to the Stage when the selected box is undone', async () => {
      focusRow('header')
      await pressWithCtrl('d')
      await pressWithCtrl('z')
      expect(document.activeElement).toBe(getRow(''))
    })
  })

  describe('Folding', () => {
    const collapse = page.getByRole('button', { name: 'Collapse Card' })
    const expand = page.getByRole('button', { name: 'Expand Card' })

    it('selects the parent when it hides the selected child', async () => {
      await collapse.click()
      expect(readSelected()).toBe('card')
      expect(getRow('modal')).toBeNull()
      await expand.click()
      expect(getRow('modal')).not.toBeNull()
    })

    it('leaves keyboard focus on the row', async () => {
      focusRow('card')
      await collapse.click()
      expect(document.activeElement).toBe(getRow('card'))
    })

    it('leaves another selection alone', async () => {
      select('header')
      await collapse.click()
      expect(readSelected()).toBe('header')
    })

    it('opens the parent of a child that is selected on the Stage', async () => {
      await collapse.click()
      getBox('modal').focus()
      await expect.poll(() => getRow('modal')).not.toBeNull()
    })
  })

  describe('Renaming', () => {
    it('renames everywhere while typing, and returns focus with Enter', async () => {
      focusRow('header')
      await press('{F2}')
      await expect.element(nameField).toHaveFocus()
      await press('Nav')
      expect(getBox('header').innerText).toContain('Nav')
      await press('{Enter}')
      await expect.element(nameField).not.toBeInTheDocument()
      expect(readBox('header').name).toBe('Nav')
      expect(document.activeElement).toBe(getRow('header'))
    })

    it('takes a name back with one undo', async () => {
      focusRow('header')
      await press('{F2}', 'Nav', '{Enter}')
      undo()
      expect(readBox('header').name).toBe('Header')
    })

    it.each(['{Enter}', '{Escape}'])(
      'calls a box without a name Untitled, and closes with %s',
      async (key) => {
        focusRow('header')
        await press('{Enter}', '{Backspace}')
        await expect.element(nameField).toHaveValue('')
        await press(key)
        expect(readBox('header').name).toBe('Untitled')
      },
    )

    it('keeps the name when focus goes somewhere else', async () => {
      await userEvent.dblClick(getRow('header'))
      await press('Nav')
      getBox('card').focus()
      await expect.element(nameField).not.toBeInTheDocument()
      expect(readBox('header').name).toBe('Nav')
      expect(document.activeElement).toBe(getBox('card'))
    })

    it('stops at 40 characters', async () => {
      focusRow('header')
      await press('{F2}')
      await nameField.fill('x'.repeat(50))
      expect(readBox('header').name).toHaveLength(40)
    })

    it('leaves the keys of the tree to the field', async () => {
      focusRow('header')
      // Arrow Up goes to the start of the field, so Delete removes the "a".
      await press('{F2}', 'a[[', '{ArrowUp}', '{Delete}')
      expect(readBox('header').name).toBe('[')
      expect(readSelected()).toBe('header')
    })

    it('lists F2 in the help', async () => {
      await press('?')
      const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
      await expect.element(help.getByText('Rename a layer')).toBeVisible()
      await expect.element(help.getByText('F2')).toBeVisible()
    })

    it('has nothing to rename on the Stage', async () => {
      select(null)
      getRow('').focus()
      await press('{F2}')
      await expect.element(nameField).not.toBeInTheDocument()
    })
  })

  describe('Pointer', () => {
    const pointed = () => document.querySelector('[data-part="pointed"]')

    it('selects a box with a click in the middle of its row', async () => {
      await userEvent.click(getRow('section-1'))
      expect(readSelected()).toBe('section-1')
      expect(store.get().scene).toBe(start)
    })

    it('outlines the box of the row under the pointer', async () => {
      await userEvent.hover(getRow('header'))
      await expect.poll(pointed).not.toBeNull()
      const { left, top } = pointed()!.getBoundingClientRect()
      const box = getBox('header').getBoundingClientRect()
      expect([left, top]).toEqual([box.left, box.top])
      expect(findContexts(getFrame())).toEqual(expectedContexts(start))
      await userEvent.hover(getRow(''))
      await expect.poll(pointed).toBeNull()
    })

    it('adds no second outline to the selected box', async () => {
      await userEvent.hover(getRow('header'))
      await expect.poll(pointed).not.toBeNull()
      await userEvent.hover(getRow('modal'))
      await expect.poll(pointed).toBeNull()
      expect(store.get().session.pointed).toBe('modal')
    })

    it('adds a child with the button in the row', async () => {
      await userEvent.hover(getRow('section-1'))
      const name = 'Add a child to Section 1'
      await tree.getByRole('button', { name }).click()
      expect(readBox(readSelected()!).name).toBe('Child 1')
      expect(readBox('section-1')).toHaveProperty('children.length', 1)
    })

    it('adds a box with the button beside the heading', async () => {
      const panel = page.getByRole('region', { name: 'Layers' })
      await panel.getByRole('button', { name: 'Add a box' }).click()
      await expect.poll(rowTexts).toContain('Box A absolute 1')
    })
  })

  describe('Finding a box', () => {
    const scroller = () => document.querySelector('[data-part="scroller"]')!
    const position = () => [scroller().scrollLeft, scroller().scrollTop]

    it('scrolls the Stage to a box that is not fully visible', async () => {
      await userEvent.click(getRow('section-2'))
      // Section 2 starts at 40, 618 on the canvas and 40px of room is left above it.
      expect(position()).toEqual([0, 578])
    })

    it('leaves the Stage where it is for a box that is visible', async () => {
      await userEvent.click(getRow('card'))
      expect(position()).toEqual([0, 0])
    })

    it('brings back a fixed box that is out of view', async () => {
      change('modal', { x: 1000, y: -300 })
      select('card')
      await userEvent.click(getRow('modal'))
      await expect.element(page.getByText('Modal is out of view')).toBeVisible()
      await page.getByRole('button', { name: 'Bring it back' }).click()
      // The frame is 880px wide, and Modal 260px.
      expect(readBox('modal')).toMatchObject({ x: 620, y: 0 })
    })

    it('brings back the parent of a child that it holds', async () => {
      const inside = { position: 'absolute', x: 16, y: 48 } as const
      const [header, ...rest] = start.boxes
      const modal = { ...readBox('modal'), ...inside, id: 'child' }
      changeScene({
        ...start,
        boxes: [{ ...header!, x: 2000, children: [modal] }, ...rest],
      })
      await userEvent.click(getRow('child'))
      await expect
        .element(page.getByText('Header is out of view'))
        .toBeVisible()
    })

    it('scrolls the list to a box that is selected on the Stage', async () => {
      await page.viewport(1440, 200)
      const isVisible = () => {
        const { top, bottom } = getRow('section-2').getBoundingClientRect()
        return top >= 48 && Math.floor(bottom) <= 200
      }
      expect(isVisible()).toBe(false)
      select('section-2')
      await expect.poll(isVisible).toBe(true)
    })
  })
})
