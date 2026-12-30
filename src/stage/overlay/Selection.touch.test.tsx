import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../../tests/helpers/build-scene.ts'
import { handles } from '../../engine/resize.ts'
import { getBox } from '../../test/interact.ts'
import { renderApp } from '../../test/render-app.tsx'

/** Where a handle is, as a direction from the middle of the box. */
const directionOf = (handle: string) => ({
  x: Number(handle.includes('e')) - Number(handle.includes('w')),
  y: Number(handle.includes('s')) - Number(handle.includes('n')),
})

function middleOf(handle: string) {
  const { x, y, width, height } = document
    .querySelector(`[data-handle="${handle}"]`)!
    .getBoundingClientRect()
  return { x: x + width / 2, y: y + height / 2 }
}

const handleAt = (x: number, y: number) =>
  document.elementFromPoint(x, y)?.getAttribute('data-handle')

describe('Selection', () => {
  it.each(handles)(
    'makes the %s handle 40px large for touch',
    async (handle) => {
      const box = parent('A', { x: 100, y: 100, width: 200, height: 200 })
      await renderApp({ scene: scene([box]), view: { selected: 'A' } })
      const { x, y } = middleOf(handle)
      const direction = directionOf(handle)
      for (const side of ['x', 'y'] as const) {
        // Away from the box, and along the edge in both directions.
        const distances = direction[side] ? [28 * direction[side]] : [-19, 19]
        for (const distance of distances) {
          const at = { x, y, [side]: { x, y }[side] + distance }
          expect(handleAt(at.x, at.y)).toBe(handle)
        }
      }
    },
  )

  it('leaves the inside of the smallest box free to drag', async () => {
    const small = child('C', { width: 48, height: 40 })
    await renderApp({
      scene: scene([parent('A', { x: 100, y: 100, children: [small] })]),
      view: { selected: 'C' },
    })
    const { x, y, width, height } = getBox('C').getBoundingClientRect()
    for (const distance of [-10, 0, 10]) {
      const front = document.elementFromPoint(
        x + width / 2 + distance,
        y + height / 2,
      )
      expect(front?.closest('[data-box]')).toBe(getBox('C'))
    }
  })
})
