import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import {
  child,
  parent,
  scene as buildScene,
} from '../../tests/helpers/build-scene.ts'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { findPlainEnglish } from '../../tests/helpers/find-plain-english.ts'
import type { ParentBox, Scene } from '../engine/scene.ts'
import { i18n } from '../i18n/i18n.ts'
import { pseudoLanguage } from '../i18n/pseudo.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { store } from '../state/store.ts'
import { focus, getBox, getCanvas, getFrame } from '../test/interact.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'

const start = zIndexTrap.scene
const scroller = page.getByRole('region', { name: /^Stage/ })
const top = (id: string) => getBox(id).getBoundingClientRect().top
const label = (id: string) => getBox(id).firstElementChild!

/** Edges on the canvas, as the Stage measured them. */
function edges(id: string) {
  const { left, top, right, bottom } = store.get().session.geometry!.boxes[id]!
  return [left, top, right, bottom].map(Math.round)
}

const change = (scene: Scene, id: string, values: Partial<ParentBox>) => ({
  ...scene,
  boxes: scene.boxes.map((box) =>
    box.id === id ? { ...box, ...values } : box,
  ),
})
const withOption = (id: string, option: keyof ParentBox['options']) => {
  const box = start.boxes.find((b) => b.id === id)!
  return change(start, id, { options: { ...box.options, [option]: true } })
}

async function scrollTo(position: number) {
  scroller.element().scrollTop = position
  await expect
    .poll(() => store.get().session.geometry!.frame.top)
    .toBeCloseTo(position)
}

describe('Stage', () => {
  describe('Positions', () => {
    it('puts the starting scene where the design says', async () => {
      await renderApp()
      expect(edges('header')).toEqual([40, 24, 640, 120])
      expect(edges('card')).toEqual([40, 150, 390, 440])
      expect(edges('modal')).toEqual([190, 74, 450, 264])
      expect(edges('section-1')).toEqual([40, 354, 640, 594])
      expect(edges('section-2')).toEqual([40, 618, 640, 858])
    })

    it('draws a child inside its parent, with real CSS', async () => {
      await renderApp()
      const { position, zIndex } = getComputedStyle(getBox('modal'))
      expect([position, zIndex]).toEqual(['fixed', '9999'])
      expect(getBox('card').contains(getBox('modal'))).toBe(true)
    })

    it('lines boxes up on a flex Stage, as direct children', async () => {
      await renderApp({ scene: { ...start, display: 'flex' } })
      expect(edges('section-1').slice(0, 2)).toEqual([414, 40])
      const ids = [...getCanvas().children]
        .map((element) => element.getAttribute('data-box'))
        .filter(Boolean)
      expect(ids).toEqual(['header', 'card', 'section-1', 'section-2'])
    })

    it('positions an absolute child of a static parent from the canvas', async () => {
      const box = child('C', { x: 0, y: 0 })
      await renderApp({
        scene: buildScene([
          parent('A', { position: 'static', children: [box] }),
        ]),
      })
      expect(edges('C').slice(0, 2)).toEqual([0, 0])
    })

    it('adds and removes the CSS of an option', async () => {
      await renderApp({ scene: withOption('card', 'opacity') })
      expect(getComputedStyle(getBox('card')).opacity).toBe('0.95')
      changeScene(start)
      expect(getComputedStyle(getBox('card')).opacity).toBe('1')
    })
  })

  describe('Scrolling', () => {
    it('keeps fixed boxes in place while the others scroll', async () => {
      await renderApp()
      const before = [top('header'), top('modal'), top('card')]
      await scrollTo(100)
      const [header, modal, card] = before
      expect([top('header'), top('modal'), top('card')]).toEqual([
        header,
        modal,
        card! - 100,
      ])
    })

    it('scrolls a fixed child whose parent has a transform', async () => {
      await renderApp({ scene: withOption('card', 'transform') })
      const before = top('modal')
      await scrollTo(100)
      expect(top('modal')).toBe(before - 100)
    })

    it('holds a sticky box at the top, without moving its siblings', async () => {
      await renderApp({ scene: change(start, 'card', { position: 'sticky' }) })
      expect(edges('card')).toEqual([40, 150, 390, 440])
      const section = edges('section-1')
      expect(section).toEqual([40, 354, 640, 594])
      await scrollTo(300)
      expect(top('card')).toBe(scroller.element().getBoundingClientRect().top)
      expect(edges('section-1')).toEqual(section)
    })

    it('sticks a box inside a fixed parent to the frame, however far the Stage is scrolled', async () => {
      const sticky = child('C', {
        position: 'sticky',
        x: 0,
        y: 0,
        stickyTop: 90,
      })
      await renderApp({
        scene: buildScene([
          parent('A', { position: 'fixed', x: 40, y: 20, children: [sticky] }),
        ]),
      })
      const stuck = scroller.element().getBoundingClientRect().top + 90
      expect(top('C')).toBe(stuck)
      await scrollTo(300)
      expect(top('C')).toBe(stuck)
    })

    it.each(['A', 'C'])(
      'stays in place when box %s, outside the frame, gets focus',
      async (id) => {
        const sticky = child('C', { position: 'sticky', x: 200, y: 200 })
        await renderApp({
          scene: buildScene([
            parent('A', {
              position: 'fixed',
              x: 700,
              y: 600,
              width: 400,
              height: 400,
              children: [sticky],
            }),
          ]),
        })
        const place = () => {
          const { left, top } = getBox('A').getBoundingClientRect()
          return [left, top]
        }
        const before = place()
        getBox(id).focus()
        expect(document.activeElement).toBe(getBox(id))
        expect(place()).toEqual(before)
      },
    )
  })

  describe('Labels', () => {
    it.each([
      ['header', 'Headerfixed · z 10'],
      ['modal', 'Modalfixed · z 9999'],
      ['section-1', 'Section 1static · z 5 (no effect)'],
      ['section-2', 'Section 2static · z auto'],
    ])('shows the values of %s', async (id, expected) => {
      await renderApp({ scene: change(start, 'section-1', { zIndex: 5 }) })
      expect(label(id).textContent).toBe(expected)
    })

    it('marks a stacking context with an icon', async () => {
      await renderApp()
      expect(label('header').querySelectorAll('svg')).toHaveLength(1)
      expect(label('section-2').querySelectorAll('svg')).toHaveLength(0)
    })

    it('takes every text from the catalogue', async () => {
      await i18n.changeLanguage(pseudoLanguage)
      await renderApp()
      expect(findPlainEnglish()).toEqual([])
    })
  })

  it('names each box for screen readers, in scene order with Tab', async () => {
    await renderApp()
    const names: (string | null)[] = []
    focus(scroller)
    for (let i = 0; i < 6; i++) {
      names.push(document.activeElement!.getAttribute('aria-label'))
      await userEvent.tab()
    }
    expect(names).toEqual([
      'Stage. Press Tab to reach a box, then use the arrow keys to move it.',
      'Header, fixed, z-index 10, stacking context',
      'Card, relative, z-index 1, stacking context',
      'Modal, fixed, z-index 9999, stacking context, trapped in Card',
      'Section 1, static, z-index auto',
      'Section 2, static, z-index auto',
    ])
  })

  describe('Stacking contexts', () => {
    const plain = change(start, 'card', { zIndex: null })

    it.each([
      ['nothing happens', () => Promise.resolve()],
      [
        'the pointer is over a box',
        () => userEvent.hover(getBox('card'), { position: { x: 20, y: 200 } }),
      ],
      ['a box has focus', () => userEvent.click(getBox('card'))],
    ])('adds none of its own while %s', async (_, act) => {
      await renderApp({ scene: plain })
      await act()
      const found = findContexts(getFrame())
      expect(found).toEqual(expectedContexts(plain))
      expect(found).not.toHaveProperty('card')
    })
  })
})
