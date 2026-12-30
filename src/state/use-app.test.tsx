import { act } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { changeSession, changeView, store } from './store.ts'
import { useApp } from './use-app.ts'

const rendered = vi.fn()

function Example() {
  rendered(useApp((state) => state.view.selected))
  return null
}

describe('useApp', () => {
  beforeEach(async () => {
    await render(<Example />)
    rendered.mockClear()
  })

  it('renders again when the selected value changes', () => {
    act(() => changeView({ selected: 'card' }))
    expect(rendered).toHaveBeenLastCalledWith('card')
  })

  it('leaves the component alone when anything else changes', () => {
    act(() => store.set({ scene: { ...store.get().scene } }))
    act(() => changeSession({ geometry: null }))
    expect(rendered).not.toHaveBeenCalled()
  })
})
