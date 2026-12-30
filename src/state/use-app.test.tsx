import { act } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { changeSession, changeView, createState, store } from './store.ts'
import { useApp } from './use-app.ts'

afterEach(() => store.set(createState(zIndexTrap)))

it('renders again only when the selected value changes', async () => {
  const rendered = vi.fn()
  function Example() {
    rendered(useApp((state) => state.view.selected))
    return null
  }
  await render(<Example />)
  expect(rendered).toHaveBeenLastCalledWith('modal')
  rendered.mockClear()

  await act(() => store.set({ scene: { ...store.get().scene } }))
  await act(() => changeSession({ geometry: null }))
  expect(rendered).not.toHaveBeenCalled()

  await act(() => changeView({ selected: 'card' }))
  expect(rendered).toHaveBeenLastCalledWith('card')
})
