import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { renderApp } from '../test/render-app.tsx'

describe('TopBar', () => {
  it.each([
    [480, 34],
    [800, 40],
  ])('makes buttons in a %spx window %spx for touch', async (width, size) => {
    await renderApp({ width })
    const button = page.getByRole('button', { name: 'Keyboard shortcuts' })
    const rect = button.element().getBoundingClientRect()
    expect([rect.width, rect.height]).toEqual([size, size])
  })
})
