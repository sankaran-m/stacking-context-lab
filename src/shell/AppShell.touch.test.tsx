import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { renderApp } from '../__tests__/render-app.tsx'

it.each([
  [480, 34],
  [800, 40],
])('sizes top bar buttons for touch at %ipx', async (width, size) => {
  await renderApp({ width })
  const button = page.getByRole('button', { name: 'Keyboard shortcuts' })
  const rect = button.element().getBoundingClientRect()
  expect([rect.width, rect.height]).toEqual([size, size])
})
