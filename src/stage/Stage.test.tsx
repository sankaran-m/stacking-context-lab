import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { changeScene, renderApp } from '../__tests__/render-app.tsx'
import {
  child,
  parent,
  scene as buildScene,
} from '../engine/__tests__/build-scene.ts'
import { sceneCases } from '../engine/__tests__/expected-results.ts'
import { toScene } from '../engine/__tests__/scene-from-case.ts'
import type { ParentBox, Scene } from '../engine/scene.ts'
import { i18n } from '../i18n/i18n.ts'
import { pseudoLanguage } from '../i18n/pseudo.ts'
import { findPlainEnglish } from '../i18n/__tests__/find-plain-english.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { store } from '../state/store.ts'
import { expectedContexts } from './__tests__/expected-contexts.ts'
import { findContexts } from './__tests__/find-contexts.ts'

const start = zIndexTrap.scene
const getBox = (id: string) =>
  document.querySelector<HTMLElement>(`[data-box="${id}"]`)!
const getCanvas = () => document.querySelector('[data-part="canvas"]')!
const getScroller = () => page.getByRole('region', { name: /^Stage/ }).element()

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

async function scrollTo(top: number) {
  getScroller().scrollTop = top
  await expect
    .poll(() => store.get().session.geometry!.frame.top)
    .toBeCloseTo(top)
}

it('puts the starting scene where the design says', async () => {
  await renderApp()
  expect(edges('header')).toEqual([40, 24, 640, 120])
  expect(edges('card')).toEqual([40, 150, 390, 440])
  expect(edges('modal')).toEqual([190, 74, 450, 264])
  expect(edges('section-1')).toEqual([40, 354, 640, 594])
  expect(edges('section-2')).toEqual([40, 618, 640, 858])
  expect(getComputedStyle(getBox('modal')).position).toBe('fixed')
  expect(getComputedStyle(getBox('modal')).zIndex).toBe('9999')
  expect(getBox('card').contains(getBox('modal'))).toBe(true)
})

it('matches the position of every box in the 61 expected scenes', async () => {
  await renderApp({ width: 880, view: { panelsHidden: true } })
  const wrong: string[] = []
  for (const expected of sceneCases) {
    const scene = toScene(expected.scene)
    // A parent grows around its children in a later change. Until then, draw it at that size.
    const boxes = scene.boxes.map((box) => {
      const [left, top, right, bottom] = expected.positions[box.id]!
      return { ...box, width: right - left, height: bottom - top }
    })
    await changeScene({ ...scene, boxes })
    for (const [id, position] of Object.entries(expected.positions)) {
      const actual = edges(id)
      if (position.some((edge, i) => Math.abs(edge - actual[i]!) > 1)) {
        wrong.push(`${expected.case} ${id}: ${position} but got ${actual}`)
      }
    }
  }
  expect(wrong).toEqual([])
})

it('lines boxes up on a flex Stage, as direct children', async () => {
  await renderApp({ scene: { ...start, display: 'flex' } })
  expect(edges('section-1').slice(0, 2)).toEqual([414, 40])
  const ids = [...getCanvas().children]
    .map((element) => element.getAttribute('data-box'))
    .filter(Boolean)
  expect(ids).toEqual(['header', 'card', 'section-1', 'section-2'])
})

it('adds and removes the CSS of an option', async () => {
  await renderApp({ scene: withOption('card', 'opacity') })
  expect(getComputedStyle(getBox('card')).opacity).toBe('0.95')
  await changeScene(start)
  expect(getComputedStyle(getBox('card')).opacity).toBe('1')
})

it('keeps fixed boxes in place while the Stage scrolls', async () => {
  await renderApp()
  const top = (id: string) => getBox(id).getBoundingClientRect().top
  const [header, modal, card] = [top('header'), top('modal'), top('card')]
  await scrollTo(100)
  expect(top('header')).toBe(header)
  expect(top('modal')).toBe(modal)
  expect(top('card')).toBe(card - 100)
})

it('positions a fixed child from a parent with transform', async () => {
  await renderApp({ scene: withOption('card', 'transform') })
  const top = () => getBox('modal').getBoundingClientRect().top
  const before = top()
  await scrollTo(100)
  expect(top()).toBe(before - 100)
})

it('positions an absolute child of a static parent from the canvas', async () => {
  const box = child('C', { x: 0, y: 0 })
  await renderApp({
    scene: buildScene([parent('A', { position: 'static', children: [box] })]),
  })
  expect(edges('C').slice(0, 2)).toEqual([0, 0])
})

it('sticks to the top without moving its siblings', async () => {
  const sticky = change(start, 'card', { position: 'sticky' })
  await renderApp({ scene: sticky })
  expect(edges('card')).toEqual([40, 150, 390, 440])
  const section = edges('section-1')
  expect(section).toEqual([40, 354, 640, 594])
  await scrollTo(300)
  expect(getBox('card').getBoundingClientRect().top).toBe(
    getScroller().getBoundingClientRect().top,
  )
  expect(edges('section-1')).toEqual(section)
})

it('labels each box with its values', async () => {
  const ignored = change(start, 'section-1', { zIndex: 5 })
  await renderApp({ scene: ignored })
  const label = (id: string) => getBox(id).firstElementChild!.textContent
  expect(label('header')).toBe('Headerfixed · z 10')
  expect(label('modal')).toBe('Modalfixed · z 9999')
  expect(label('section-1')).toBe('Section 1static · z 5 (no effect)')
  expect(label('section-2')).toBe('Section 2static · z auto')
  const icons = ['header', 'section-2'].map(
    (id) => getBox(id).firstElementChild!.querySelectorAll('svg').length,
  )
  expect(icons).toEqual([1, 0])
})

it('is reached with Tab, in scene order, with a name for each box', async () => {
  await renderApp()
  const names: (string | null)[] = []
  ;(getScroller() as HTMLElement).focus()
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

it('takes every text from the catalogue', async () => {
  await i18n.changeLanguage(pseudoLanguage)
  await renderApp()
  expect(findPlainEnglish()).toEqual([])
})

it('has no stacking context that the scene does not ask for', async () => {
  const plain = change(start, 'card', { zIndex: null })
  await renderApp({ scene: plain })
  const check = () => findContexts(getCanvas())
  expect(check()).toEqual(expectedContexts(plain))
  expect(check()).not.toHaveProperty('card')

  await userEvent.hover(getBox('card'), { position: { x: 20, y: 200 } })
  expect(check()).toEqual(expectedContexts(plain))
  getBox('card').focus()
  expect(check()).toEqual(expectedContexts(plain))

  // The check itself notices a stray property, on a box, a label or an ancestor.
  const label = getBox('header').firstElementChild as HTMLElement
  getBox('card').style.willChange = 'transform'
  label.style.opacity = '0.9'
  document.body.style.filter = 'none'
  expect(check()).toEqual({
    ...expectedContexts(plain),
    card: ['will-change'],
    div: ['opacity'],
  })
  document.body.removeAttribute('style')
})
