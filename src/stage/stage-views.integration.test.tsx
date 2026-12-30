import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { changeBox } from '../engine/scene.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { reorderBox } from '../state/box-commands.ts'
import { openScene, resetScene } from '../state/scene-commands.ts'
import { stickyToolbar } from '../scenes/sticky-toolbar.ts'
import { store } from '../state/store.ts'
import {
  effectiveZoom,
  set3d,
  setAngle,
  toggleContexts,
} from '../state/view-commands.ts'
import { focus, getFrame, pressWithCtrl } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'

const toolbar = page.getByRole('toolbar', { name: 'Stage tools' })
const zoomOutButton = toolbar.getByRole('button', { name: 'Zoom out' })
const zoomInButton = toolbar.getByRole('button', { name: 'Zoom in' })
const zoomFitButton = toolbar.getByRole('button', { name: /^Zoom to fit/ })
const contextsButton = toolbar.getByRole('button', {
  name: 'Show stacking contexts',
})
const view3dButton = toolbar.getByRole('button', { name: '3D' })
const view2dButton = toolbar.getByRole('button', { name: '2D' })

const outlines = () => [
  ...document.querySelectorAll<HTMLElement>('[data-part="context-outline"]'),
]
const sheets = () => [...document.querySelectorAll<HTMLElement>('[data-sheet]')]

describe('Stage views', () => {
  describe('View controls', () => {
    it('disables zoom and stacking-context toggle in 3D', async () => {
      await renderApp()
      await view3dButton.click()
      await expect
        .element(zoomOutButton)
        .toHaveAttribute('aria-disabled', 'true')
      await expect
        .element(zoomFitButton)
        .toHaveAttribute('aria-disabled', 'true')
      await expect
        .element(zoomInButton)
        .toHaveAttribute('aria-disabled', 'true')
      await expect
        .element(contextsButton)
        .toHaveAttribute('aria-disabled', 'true')
      await view2dButton.click()
      await expect.element(contextsButton).toBeEnabled()
    })

    it('disables zoom out at 50% and zoom in at 200%', async () => {
      await renderApp({ view: { zoom: 50 } })
      await expect
        .element(zoomOutButton)
        .toHaveAttribute('aria-disabled', 'true')
      await expect.element(zoomInButton).toBeEnabled()
      await renderApp({ view: { zoom: 200 } })
      await expect
        .element(zoomInButton)
        .toHaveAttribute('aria-disabled', 'true')
      await expect.element(zoomOutButton).toBeEnabled()
    })

    it('hides zoom out and zoom in at 480px or less', async () => {
      await renderApp({ width: 480, height: 800 })
      expect(
        document
          .querySelector('button[aria-label="Zoom out"]')!
          .checkVisibility(),
      ).toBe(false)
      expect(
        document
          .querySelector('button[aria-label="Zoom in"]')!
          .checkVisibility(),
      ).toBe(false)
      expect(zoomFitButton.element().checkVisibility()).toBe(true)
    })
  })

  describe('Stacking-context outlines', () => {
    it('shows the four outlines of the starting scene when toggled on', async () => {
      await renderApp()
      await contextsButton.click()
      expect(store.get().view.showContexts).toBe(true)
      const found = outlines().map((element) => ({
        context: element.dataset.context,
        text: element.textContent,
      }))
      expect(found).toEqual(
        expect.arrayContaining([
          { context: 'header', text: 'Header (stacking context)' },
          { context: 'card', text: 'Card (stacking context)' },
          { context: 'modal', text: '' },
          { context: 'stage', text: 'Stage (root stacking context)' },
        ]),
      )
      expect(found).toHaveLength(4)
    })

    it('toggles outlines with O', async () => {
      await renderApp()
      focus(page.getByRole('region', { name: /^Stage/ }))
      await userEvent.keyboard('o')
      expect(store.get().view.showContexts).toBe(true)
      expect(outlines()).toHaveLength(4)
      await userEvent.keyboard('o')
      expect(store.get().view.showContexts).toBe(false)
      expect(outlines()).toHaveLength(0)
    })

    it('draws outlines in front of a top-layer dialog', async () => {
      await renderApp({
        scene: changeBox(zIndexTrap.scene, 'modal', { topLayer: 'dialog' }),
      })
      toggleContexts()
      await expect.poll(() => outlines().length).toBe(4)
      for (const element of outlines()) {
        expect(element.closest('[data-part="scroller"]')).toBeNull()
      }
    })
  })

  describe('3D view', () => {
    it('stacks the starting scene sheets from bottom to top', async () => {
      await renderApp()
      await view3dButton.click()
      const entries = sheets()
        .toSorted((a, b) => Number(a.dataset.order) - Number(b.dataset.order))
        .map((element) => [
          element.dataset.sheet,
          element.firstElementChild?.textContent,
          element.lastElementChild?.textContent,
        ])
      expect(entries).toEqual([
        ['section-1', 'Section 1', 'normal flow'],
        ['section-2', 'Section 2', 'normal flow'],
        ['card', 'Card', 'level 1'],
        ['modal', 'Modal', 'z 9999 inside Card'],
        ['header', 'Header', 'level 10'],
      ])
    })

    it('labels top-layer sheets as top layer', async () => {
      await renderApp({
        scene: changeBox(zIndexTrap.scene, 'modal', { topLayer: 'dialog' }),
      })
      set3d(true)
      await expect.poll(() => sheets().length).toBe(5)
      const modalSheet = document.querySelector('[data-sheet="modal"]')!
      expect(modalSheet.lastElementChild?.textContent).toBe('top layer')
    })

    it('switches between 2D and 3D with 3, but ignores 3 in a text field', async () => {
      await renderApp()
      const zField = page.getByRole('textbox', { name: 'z-index' })
      focus(zField)
      await userEvent.keyboard('3')
      expect(store.get().session.is3d).toBe(false)
      focus(page.getByRole('region', { name: /^Stage/ }))
      await userEvent.keyboard('3')
      expect(store.get().session.is3d).toBe(true)
      await userEvent.keyboard('3')
      expect(store.get().session.is3d).toBe(false)
    })

    it('selects a sheet on a short press, and orbits by 0.3 degrees per pixel', async () => {
      await renderApp()
      set3d(true)
      setAngle({ tilt: 54, turn: -32 })
      await expect.poll(() => sheets().length).toBe(5)

      const view = document.querySelector('[data-part="view-3d"]')!
      const area = view.getBoundingClientRect()
      const headerSheet = document.querySelector('[data-sheet="header"]')!
      // The sheet is rotated in 3D, so its name hits the painted face directly.
      await userEvent.click(headerSheet.firstElementChild!)
      expect(store.get().view.selected).toBe('header')

      const startX = area.left + 200
      const startY = area.top + 200
      view.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          button: 0,
          isPrimary: true,
          pointerId: 1,
          clientX: startX,
          clientY: startY,
        }),
      )
      window.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 1,
          clientX: startX + 100,
          clientY: startY + 20,
        }),
      )
      window.dispatchEvent(
        new PointerEvent('pointerup', {
          pointerId: 1,
          clientX: startX + 100,
          clientY: startY + 20,
        }),
      )
      expect(store.get().view.angle).toEqual({ tilt: 48, turn: -62 })
      expect(store.get().view.selected).toBe('header')
    })

    it('updates the transform when a box is reordered', async () => {
      await renderApp()
      set3d(true)
      await expect.poll(() => sheets().length).toBe(5)
      const section1 = document.querySelector<HTMLElement>(
        '[data-sheet="section-1"]',
      )!
      const before = section1.style.transform
      reorderBox('section-1', 1)
      await expect.poll(() => section1.style.transform).not.toBe(before)
    })
  })

  describe('Zoom', () => {
    it('steps in twice and out three times from 100%', async () => {
      await renderApp({ view: { zoom: 100 } })
      const seen: (string | null)[] = []
      for (const button of [
        zoomInButton,
        zoomInButton,
        zoomOutButton,
        zoomOutButton,
        zoomOutButton,
      ]) {
        await button.click()
        seen.push(zoomFitButton.element().textContent)
      }
      expect(seen).toEqual(['125%', '150%', '125%', '100%', '90%'])
    })

    it('zooms with Ctrl shortcuts in 2D and leaves them to the browser in 3D', async () => {
      await renderApp({ view: { zoom: 100 } })
      const prevented: boolean[] = []
      const record = (event: KeyboardEvent) => {
        if (['+', '=', '-', '0'].includes(event.key)) {
          prevented.push(event.defaultPrevented)
        }
      }
      window.addEventListener('keydown', record)
      try {
        await pressWithCtrl('=')
        expect(effectiveZoom(store.get())).toBe(125)
        await pressWithCtrl('-')
        expect(effectiveZoom(store.get())).toBe(100)
        await pressWithCtrl('0')
        expect(store.get().view.zoom).toBeNull()
        set3d(true)
        await pressWithCtrl('=')
        expect(store.get().view.zoom).toBeNull()
        expect(prevented).toEqual([true, true, true, false])
      } finally {
        window.removeEventListener('keydown', record)
      }
    })

    it('zooms smoothly with Ctrl + wheel and prevents scrolling', async () => {
      await renderApp({ view: { zoom: 100 } })
      const event = new WheelEvent('wheel', {
        bubbles: true,
        cancelable: true,
        ctrlKey: true,
        deltaY: -100,
      })
      getFrame().dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
      expect(effectiveZoom(store.get())).toBeCloseTo(
        100 * Math.exp(100 / 300),
        1,
      )
    })

    it('fits a 340px wide Stage to 50% and returns to fit on reset and scene change', async () => {
      await renderApp({ width: 340, height: 800 })
      await expect.poll(() => effectiveZoom(store.get())).toBe(50)
      await pressWithCtrl('=')
      expect(store.get().view.zoom).toBe(67)
      resetScene()
      expect(store.get().view.zoom).toBeNull()
      expect(effectiveZoom(store.get())).toBe(50)
      await pressWithCtrl('=')
      expect(store.get().view.zoom).toBe(67)
      openScene(stickyToolbar)
      expect(store.get().view.zoom).toBeNull()
    })

    it('keeps handles at the same visual size at 125% zoom', async () => {
      await renderApp({ view: { zoom: 125 } })
      const handle = document.querySelector('[data-handle="se"]')!
      expect(handle.getBoundingClientRect().width).toBeCloseTo(22, 0)
    })

    it('adds no extra stacking contexts at 125% zoom', async () => {
      await renderApp({ view: { zoom: 125 } })
      expect(findContexts(getFrame())).toEqual({
        ...expectedContexts(zIndexTrap.scene),
        frame: ['contain', 'transform'],
      })
    })
  })
})
