import { beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { child, parent, scene } from '../../../tests/helpers/build-scene.ts'
import { findPlainEnglish } from '../../../tests/helpers/find-plain-english.ts'
import { changeBox, type ParentBox } from '../../engine/scene.ts'
import { i18n } from '../../i18n/i18n.ts'
import { pseudoLanguage } from '../../i18n/pseudo.ts'
import { cutOffMenu } from '../../scenes/cut-off-menu.ts'
import { modalAndMenu } from '../../scenes/modal-and-menu.ts'
import { zIndexTrap } from '../../scenes/z-index-trap.ts'
import { commit, select } from '../../state/commands.ts'
import { setTopLayer } from '../../state/property-commands.ts'
import { store } from '../../state/store.ts'
import { focus, getBox } from '../../test/interact.ts'
import { renderApp } from '../../test/render-app.tsx'

const panel = page.getByRole('region', { name: 'Explanation' })
const title = panel.getByRole('heading', { level: 2 })
const explainView = panel.getByRole('tabpanel', { name: 'Explain' })
const entries = () =>
  explainView
    .getByRole('heading', { level: 3 })
    .elements()
    .map((element) => element.textContent)
    .filter((text) => /^Cover(s|ed by) /.test(text))
const fixes = () =>
  explainView
    .getByRole('button')
    .elements()
    .map((element) => element.textContent)
const fix = (name: string) => explainView.getByRole('button', { name })

/** The box that the browser shows at a point which Header and Modal share. */
function findFront() {
  const { left, top } = getBox('modal').getBoundingClientRect()
  const found = document.elementsFromPoint(left + 100, top + 20)
  return found.find((element) => element.matches('[data-box]'))
}

const cssView = panel.getByRole('tabpanel', { name: 'CSS' })
const openCss = () => panel.getByRole('tab', { name: 'CSS' }).click()
const readCss = () =>
  cssView.element().querySelector('pre')!.textContent.trimEnd().split('\n')

const section = (values: Partial<ParentBox>) => ({
  ...zIndexTrap.scene,
  boxes: zIndexTrap.scene.boxes.map((box) =>
    box.id === 'section-1' ? { ...box, ...values } : box,
  ),
})

describe('ExplanationPanel', () => {
  describe('Explain view', () => {
    it('says that nothing covers Header, and what it is positioned from', async () => {
      await renderApp({ view: { selected: 'header' } })
      await expect.element(title).toHaveTextContent('Nothing covers Header')
      const text =
        'Positioned from the viewport, so it stays put when you scroll.'
      await expect.element(explainView.getByText(text)).toBeVisible()
    })

    it('checks what still works for the trapped Modal', async () => {
      await renderApp()
      await expect.element(title).toHaveTextContent('Modal is trapped in Card')
      const checks = explainView.getByRole('listitem').elements().slice(0, 2)
      expect(checks.map((check) => check.textContent)).toEqual([
        'Fixed to the viewportIt stays put when you scroll.',
        'z-index: 9999 only counts inside CardCard is a stacking context because of z-index: 1. To the rest of the page, everything in Card is at level 1.',
      ])
    })

    it('compares the two boxes that count, with the front box first', async () => {
      await renderApp()
      expect(entries()).toEqual(['Covered by Header'])
      const comparison = explainView.getByRole('list', {
        name: 'Compared on the Stage',
      })
      const rows = comparison.getByRole('listitem').elements()
      expect(rows.map((row) => row.textContent)).toEqual([
        'Header10',
        'Card contains Modal1',
      ])
      const reason =
        'On the Stage, Header is at level 10 and Card is at level 1. The higher level is in front.'
      await expect.element(explainView.getByText(reason)).toBeVisible()
    })

    it('names normal flow where a box has no level', async () => {
      await renderApp({ view: { selected: 'card' } })
      expect(entries()).toEqual(['Covers Section 1'])
      await expect
        .element(explainView.getByText('Section 1normal flow'))
        .toBeVisible()
    })

    it('says what to do when nothing overlaps', async () => {
      await renderApp({
        scene: scene([parent('A')]),
        view: { selected: 'A' },
      })
      const text =
        'Nothing overlaps A at the moment. Drag it over another box, or scroll the Stage.'
      await expect.element(explainView.getByText(text)).toBeVisible()
    })

    it('asks for a box when the Stage is selected', async () => {
      await renderApp({ view: { selected: null } })
      await expect.element(title).toHaveTextContent('Nothing selected')
      const text = 'Select a box to see what’s covering it and why.'
      await expect.element(explainView.getByText(text)).toBeVisible()
    })

    it('adds a box that scrolls under Header', async () => {
      await renderApp({ view: { selected: 'header' } })
      expect(entries()).toEqual(['Covers Modal'])
      document.querySelector('[data-part="scroller"]')!.scrollTo({ top: 550 })
      await expect
        .poll(entries)
        .toEqual(['Covers Modal', 'Covers Section 1', 'Covers Section 2'])
    })

    it('starts at the top for another box', async () => {
      await renderApp({ height: 700 })
      explainView.element().scrollTo(0, 80)
      expect(explainView.element().scrollTop).toBeGreaterThan(0)
      select('header')
      await expect.poll(() => explainView.element().scrollTop).toBe(0)
    })
  })

  describe('Box that is cut off', () => {
    const menu = 'cut-off-menu.menu'
    const read = () => (explainView.element() as HTMLElement).innerText

    it('says so first, and that no z-index changes it', async () => {
      await renderApp({ scene: cutOffMenu.scene })
      await expect.element(title).toHaveTextContent('Menu is cut off by Panel')
      const heading = explainView.getByRole('heading', { level: 3 })
      expect(heading.elements().map(({ textContent }) => textContent)).toEqual([
        'Cut off by Panel',
      ])
      expect(read()).toContain('Positioned from its parent, Panel.')
      expect(read()).toContain(
        'Panel has overflow: clip, so the part of Menu outside it isn’t drawn. A z-index can’t bring it back.',
      )
      expect(fixes()).toEqual([
        'Remove overflow: clip from Panel',
        'Move Menu to the Stage',
        'Set Menu to position: fixed',
      ])
    })

    it('says when none of it is drawn', async () => {
      await renderApp({ scene: cutOffMenu.scene })
      commit(changeBox(store.get().scene, menu, { x: 400 }))
      await expect
        .poll(read)
        .toContain(
          'Panel has overflow: clip, and Menu is completely outside it, so none of it is drawn. A z-index can’t bring it back.',
        )
    })

    it.each([
      'Remove overflow: clip from Panel',
      'Move Menu to the Stage',
      'Set Menu to position: fixed',
    ])('keeps the box in place: %s', async (name) => {
      await renderApp({ scene: cutOffMenu.scene })
      const place = getBox(menu).getBoundingClientRect()
      await fix(name).click()
      expect(getBox(menu).getBoundingClientRect()).toEqual(place)
      await expect.element(title).not.toHaveTextContent('cut off')
    })
  })

  describe('Box in the top layer', () => {
    const inScene = (name: string) => `modal-and-menu.${name}`
    const read = () => (explainView.element() as HTMLElement).innerText

    beforeEach(async () => {
      await renderApp({ scene: modalAndMenu.scene })
      setTopLayer(inScene('modal'), 'dialog')
    })

    it('says that neither its parent nor its z-index matters', async () => {
      await expect.element(title).toHaveTextContent('Nothing covers Modal')
      expect(read()).toContain(
        'Modal is in the top layer, so its parent and its z-index don’t matter. Positioned from the viewport, so it stays put when you scroll.',
      )
    })

    it('mentions no parent for a box on the Stage', async () => {
      setTopLayer(inScene('header'), 'popover')
      select(inScene('header'))
      await expect
        .poll(read)
        .toContain(
          'Header is in the top layer, so its z-index doesn’t matter. Positioned',
        )
    })

    it('offers no fix for what it covers', async () => {
      select(inScene('header'))
      await expect
        .element(title)
        .toHaveTextContent('Header is covered by Modal')
      expect(entries()).toEqual(['Covered by Modal'])
      expect(read()).toMatch(/Modal\s+top layer\s+Header\s+10/)
      expect(read()).toContain(
        'Modal is in the top layer, which is in front of everything on the page.',
      )
      expect(fixes()).toEqual([])
    })

    it('says which of two opens last', async () => {
      setTopLayer(inScene('menu'), 'popover')
      commit(changeBox(store.get().scene, inScene('menu'), { x: 300, y: 100 }))
      await expect
        .poll(read)
        .toContain(
          'Menu and Modal are both in the top layer. The box that opened last is in front. The lab opens them in DOM order, so here that’s Menu.',
        )
    })

    it('says how a real page opens it, which is not part of the CSS', async () => {
      await openCss()
      expect(readCss()).toEqual([
        'position: fixed;',
        'z-index: 9999; /* ignored */',
        'left: 300px;  top: 60px;',
        'width: 260px;  height: 140px;',
        'margin: 0;',
        'overflow: visible;',
      ])
      const readNote = () => cssView.element().querySelector('p')?.innerText
      expect(readNote()).toBe(
        'On a real page, this is a dialog element opened with showModal(). Here, the lab draws it last in its frame, because a real one would cover the lab too.',
      )
      setTopLayer(inScene('modal'), 'popover')
      await expect
        .poll(readNote)
        .toBe(
          'On a real page, this box has the popover attribute and opens with showPopover(). Here, the lab draws it last in its frame, because a real one would cover the lab too.',
        )
      setTopLayer(inScene('modal'), null)
      await expect.poll(readNote).toBeUndefined()
    })
  })

  describe('Fixes', () => {
    const labels = [
      'Set Card to z-index: auto',
      'Move Modal to the Stage',
      'Set Card to z-index: 11',
    ]

    it('offers three fixes for Modal', async () => {
      await renderApp()
      expect(fixes()).toEqual(labels)
      expect(findFront()).toBe(getBox('header'))
    })

    it.each(labels)('brings Modal to the front with "%s"', async (label) => {
      await renderApp()
      const before = getBox('modal').getBoundingClientRect()
      await fix(label).click()
      expect(findFront()).toBe(getBox('modal'))
      expect(getBox('modal').getBoundingClientRect()).toEqual(before)
      expect(entries()).not.toContain('Covered by Header')
      expect(store.get().history.past).toHaveLength(1)
      expect(store.get().view.selected).toBe('modal')
    })

    it('makes a static box relative, where it is', async () => {
      const boxes = [
        parent('B', { position: 'static', zIndex: null, x: 80, y: 60 }),
        parent('A', { position: 'relative', zIndex: null, x: 0, y: -100 }),
      ]
      await renderApp({ scene: scene(boxes), view: { selected: 'B' } })
      const before = getBox('B').getBoundingClientRect()
      await fix('Set B to position: relative and z-index: 1').click()
      await expect.element(title).toHaveTextContent('Nothing covers B')
      expect(getBox('B').getBoundingClientRect()).toEqual(before)
    })

    it('brings a child in front of its own parent', async () => {
      const boxes = [
        parent('A', {
          position: 'relative',
          zIndex: null,
          children: [child('C', { zIndex: -1 })],
        }),
      ]
      await renderApp({ scene: scene(boxes), view: { selected: 'C' } })
      expect(fixes()).toEqual([
        'Add isolation: isolate to A',
        'Set C to z-index: 1',
      ])
      await fix('Add isolation: isolate to A').click()
      await expect.element(title).toHaveTextContent('Nothing covers C')
    })

    it('keeps keyboard focus in the view when the button goes away', async () => {
      await renderApp()
      focus(fix('Set Card to z-index: auto'))
      await userEvent.keyboard('{Enter}')
      await expect.element(explainView).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      expect(store.get().history.past).toHaveLength(1)
    })
  })

  describe('CSS view', () => {
    it('marks values that have no effect', async () => {
      await renderApp({
        scene: section({ zIndex: 5 }),
        view: { selected: 'section-1', explanation: 'css' },
      })
      await expect.element(title).toHaveTextContent('CSS for Section 1')
      expect(readCss()).toEqual([
        'position: static;',
        'z-index: 5; /* ignored */',
        'left: 0px;  top: 0px; /* ignored */',
        'width: 600px;  height: 240px;',
      ])
    })

    it('shows the size that a parent has grown to', async () => {
      const boxes = [
        parent('A', {
          position: 'relative',
          width: 200,
          children: [child('C', { x: 16, width: 300 })],
        }),
      ]
      await renderApp({ scene: scene(boxes), view: { selected: 'A' } })
      await openCss()
      const { width } = getBox('A').getBoundingClientRect()
      expect(width).toBeGreaterThan(300)
      expect(readCss()).toContain(`width: ${width}px;  height: 200px;`)
    })

    it('asks for a box when the Stage is selected', async () => {
      await renderApp({ view: { selected: null, explanation: 'css' } })
      await expect.element(title).toHaveTextContent('Nothing selected')
      const text = 'Select a box to see its CSS.'
      await expect.element(cssView.getByText(text)).toBeVisible()
    })

    it('stays open for the next box', async () => {
      await renderApp()
      await openCss()
      select('header')
      await expect.element(title).toHaveTextContent('CSS for Header')
      expect(store.get().view.explanation).toBe('css')
    })
  })

  it.each([
    ['a trapped box', 'modal', 'explain'],
    ['a box in front', 'card', 'explain'],
    ['nothing', null, 'explain'],
    ['CSS', 'card', 'css'],
  ] as const)(
    'takes every text for %s from the catalogue',
    async (_, selected, explanation) => {
      await renderApp({ view: { selected, explanation } })
      await i18n.changeLanguage(pseudoLanguage)
      await expect.element(page.getByRole('tree')).toBeVisible()
      expect(findPlainEnglish()).toEqual([])
    },
  )
})
