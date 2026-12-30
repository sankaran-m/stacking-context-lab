import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { focus } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'

const edge = page.getByRole('separator', { name: 'Resize the inspector' })
const width = () => edge.element().parentElement!.getBoundingClientRect().width
const reported = () => Number(edge.element().getAttribute('aria-valuenow'))

/** Drags the edge to the left by a distance, and moves the pointer once more after that. */
async function drag(distance: number) {
  const element = edge.element()
  const send = (type: string, clientX: number) =>
    element.dispatchEvent(
      new PointerEvent(type, { bubbles: true, clientX, pointerId: 1 }),
    )
  element.setPointerCapture = vi.fn()
  send('pointerdown', 1000)
  send('pointermove', 1000 - distance / 2)
  send('pointermove', 1000 - distance)
  send('lostpointercapture', 1000 - distance)
  send('pointermove', 0)
  await new Promise(requestAnimationFrame)
}

describe('Inspector', () => {
  it.each([
    ['ArrowLeft', 336],
    ['ArrowRight', 296],
    ['Home', 260],
    ['End', 520],
  ])('resizes with %s to %spx', async (key, expected) => {
    await renderApp()
    focus(edge)
    await userEvent.keyboard(`{${key}}`)
    expect([width(), reported()]).toEqual([expected, expected])
  })

  it('stops at its smallest width', async () => {
    await renderApp()
    focus(edge)
    await userEvent.keyboard('{Home}{ArrowRight}')
    expect(width()).toBe(260)
  })

  it.each([
    [50, 366],
    [-900, 260],
    [900, 520],
  ])('follows a drag of %spx, up to %spx', async (distance, expected) => {
    await renderApp()
    await drag(distance)
    expect([width(), reported()]).toEqual([expected, expected])
  })

  it('returns to its first width with a double click', async () => {
    await renderApp({ view: { inspectorWidth: 500 } })
    await edge.dblClick()
    expect(width()).toBe(316)
  })

  it('leaves room for the Stage in a smaller window', async () => {
    await renderApp({ width: 1000, view: { inspectorWidth: 500 } })
    expect([width(), reported()]).toEqual([400, 400])
    await expect.element(edge).toHaveAttribute('aria-valuemax', '400')
  })

  it('returns to the chosen width when the window is large again', async () => {
    await renderApp({ width: 1000, view: { inspectorWidth: 500 } })
    await page.viewport(1440, 900)
    await expect.poll(width).toBe(500)
  })
})
