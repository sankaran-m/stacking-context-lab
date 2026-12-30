import { beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import {
  changeBox,
  findBox,
  options,
  topLayers,
  type ParentBox,
} from '../engine/scene.ts'
import { modalAndMenu } from '../scenes/modal-and-menu.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { select, undo, redo } from '../state/commands.ts'
import { setTopLayer } from '../state/property-commands.ts'
import { store } from '../state/store.ts'
import { getBox, getCanvas, getFrame } from '../test/interact.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'

const start = zIndexTrap.scene
const withDialog = changeBox(start, 'modal', { topLayer: 'dialog' })
const names = ['header', 'card', 'modal', 'menu'] as const
const [header, card, modal, menu] = names.map(
  (name) => `modal-and-menu.${name}`,
) as [string, string, string, string]

/** The boxes, backdrops and other parts directly in the frame, from back to front. */
const inFrame = () =>
  [...getFrame().children].map(
    (element) =>
      element.getAttribute('data-box') ?? element.getAttribute('data-part'),
  )
const part = (name: string) => document.querySelector(`[data-part="${name}"]`)
const placeOf = (element: Element) => {
  const { left, top } = element.getBoundingClientRect()
  return [left, top]
}

/** The box or part that the browser finds first at a point inside a box. */
function findAt(id: string, x: number, y: number) {
  const { left, top } = getBox(id).getBoundingClientRect()
  return document
    .elementFromPoint(left + x, top + y)
    ?.closest('[data-box], [data-handle]')
}

async function scrollTo(top: number) {
  part('scroller')!.scrollTo({ top })
  await expect.poll(() => store.get().session.geometry!.frame.top).toBe(top)
}

describe('Boxes in the top layer', () => {
  beforeEach(() => renderApp({ scene: modalAndMenu.scene }))

  describe('Structure', () => {
    it('is drawn last in the frame, in the order of the scene', () => {
      changeScene(
        scene([
          parent('A', {
            position: 'fixed',
            topLayer: 'popover',
            children: [
              child('A1', { position: 'fixed', topLayer: 'dialog' }),
              child('A2'),
            ],
          }),
          parent('B', { position: 'fixed', topLayer: 'dialog' }),
          parent('C'),
        ]),
      )
      expect(inFrame().slice(0, 6)).toEqual([
        'scroller',
        'A',
        'backdrop',
        'A1',
        'backdrop',
        'B',
      ])
      expect(getBox('A').contains(getBox('A2'))).toBe(true)
      expect([...getCanvas().querySelectorAll('[data-box]')]).toEqual([
        getBox('C'),
      ])
    })

    it('leaves out the z-index', () => {
      setTopLayer(modal, 'dialog')
      const { position, zIndex } = getComputedStyle(getBox(modal))
      expect([position, zIndex]).toEqual(['fixed', 'auto'])
    })

    it('is not affected by what its parent does', () => {
      const boxes = start.boxes.map((box): ParentBox =>
        box.id === 'card'
          ? {
              ...box,
              options: { ...box.options, transform: true, opacity: true },
            }
          : box,
      )
      changeScene({ ...start, boxes })
      setTopLayer('modal', 'dialog')
      expect(getBox('card').contains(getBox('modal'))).toBe(false)
      expect(getBox('modal').parentElement).toBe(getFrame())
    })

    it('has its label and its name for screen readers', () => {
      setTopLayer(modal, 'dialog')
      expect(getBox(modal).firstElementChild!.textContent).toBe(
        'Modalfixed · top layer',
      )
      expect(getBox(modal).getAttribute('aria-label')).toBe(
        'Modal, fixed, top layer, stacking context',
      )
    })
  })

  it.each(
    topLayers.flatMap((kind) =>
      options.map((option) => [kind, option] as const),
    ),
  )(
    'adds no stacking context but the box itself: %s in a parent with %s',
    (topLayer, option) => {
      const open = { position: 'fixed', topLayer } as const
      const input = scene([
        parent('A', {
          position: 'relative',
          zIndex: null,
          options: [option],
          children: [child('C', open), child('D', { zIndex: null })],
        }),
        parent('B', { ...open, options: [option], children: [child('E')] }),
      ])
      changeScene(input)
      select('C')
      expect(findContexts(getFrame())).toEqual(expectedContexts(input))
    },
  )

  describe('Backdrop', () => {
    it('is behind a dialog, over the whole frame, and lets the pointer through', async () => {
      setTopLayer(modal, 'dialog')
      const backdrop = part('backdrop')!
      expect(backdrop.nextElementSibling).toBe(getBox(modal))
      expect(backdrop.getBoundingClientRect()).toEqual(
        getFrame().getBoundingClientRect(),
      )
      await userEvent.click(getBox(header), { position: { x: 20, y: 60 } })
      expect(store.get().view.selected).toBe(header)
    })

    it('does not exist for a popover', () => {
      setTopLayer(menu, 'popover')
      expect(part('backdrop')).toBeNull()
    })
  })

  describe('Outlines', () => {
    it.each([
      ['header', 's'],
      ['card', 'ne'],
    ])(
      'puts them in front of a dialog, with handles that can be used: %s, %s',
      async (name, side) => {
        setTopLayer(modal, 'dialog')
        const id = `modal-and-menu.${name}`
        select(id)
        await expect
          .poll(() => getFrame().lastElementChild!.contains(part('outline')))
          .toBe(true)
        // These points are behind Modal.
        const { width, height } = getBox(id).getBoundingClientRect()
        const [x, y] = side === 's' ? [300, height - 1] : [width - 1, 1]
        expect(findAt(id, x, y)).toBe(
          document.querySelector(`[data-handle="${side}"]`),
        )
      },
    )

    it('moves them with a box that scrolls, while the dialog stays', async () => {
      setTopLayer(modal, 'dialog')
      select(card)
      await expect.poll(() => part('outline')).not.toBeNull()
      const before = [placeOf(part('outline')!), placeOf(getBox(modal))]
      await scrollTo(100)
      const [[left, top], dialog] = before as [[number, number], number[]]
      await expect
        .poll(() => placeOf(part('outline')!))
        .toEqual([left, top - 100])
      expect(placeOf(getBox(modal))).toEqual(dialog)
      expect(placeOf(getBox(card))).toEqual([left, top - 100])
    })
  })

  it('scrolls the Stage with the wheel over a dialog', async () => {
    setTopLayer(modal, 'dialog')
    getBox(modal).dispatchEvent(
      new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true }),
    )
    await expect.poll(() => part('scroller')!.scrollTop).toBe(100)
  })

  it('covers nothing outside the frame, even at its edge', () => {
    const wide = { position: 'fixed', topLayer: 'dialog', x: -100 } as const
    changeScene(
      scene([parent('A', { ...wide, zIndex: 2147483647, width: 1200 })]),
    )
    const { left, top, right } = getFrame().getBoundingClientRect()
    const y = top + 200
    const at = (x: number) =>
      document.elementFromPoint(x, y)?.closest('[data-box]') ?? null
    expect([at(left - 4), at(left + 4), at(right - 4), at(right + 4)]).toEqual([
      null,
      getBox('A'),
      getBox('A'),
      null,
    ])
    const toolbar = page.getByRole('toolbar', { name: 'Stage tools' }).element()
    const area = toolbar.getBoundingClientRect()
    const found = document.elementFromPoint(area.left + 20, area.top + 10)
    expect(toolbar.contains(found)).toBe(true)
  })

  describe('Keyboard focus', () => {
    it('stays on a box that enters or leaves the top layer', () => {
      setTopLayer(menu, 'popover')
      getBox(menu).focus()
      undo()
      expect(findBox(store.get().scene, menu)!.box.topLayer).toBeNull()
      expect(document.activeElement).toBe(getBox(menu))
      redo()
      expect(getFrame().contains(getBox(menu))).toBe(true)
      expect(document.activeElement).toBe(getBox(menu))
    })

    it('comes to the box last with Tab', async () => {
      changeScene(withDialog)
      const order: (string | null)[] = []
      getBox('header').focus()
      for (let i = 0; i < 5; i++) {
        order.push(document.activeElement!.getAttribute('data-box'))
        await userEvent.tab()
      }
      expect(order).toEqual([
        'header',
        'card',
        'section-1',
        'section-2',
        'modal',
      ])
    })

    it('moves the box with the arrow keys', async () => {
      setTopLayer(modal, 'dialog')
      getBox(modal).focus()
      await userEvent.keyboard('{ArrowRight}')
      expect(findBox(store.get().scene, modal)!.box.x).toBe(304)
    })
  })
})
