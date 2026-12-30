import { act } from 'react'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import App from '../App.tsx'
import type { Scene } from '../engine/scene.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { createState, store } from '../state/store.ts'

/** Shows the whole app in a window of this size, with a scene of the test's choice. */
export async function renderApp({
  scene = zIndexTrap.scene,
  width = 1000,
  height = 792,
}: { scene?: Scene; width?: number; height?: number } = {}) {
  await page.viewport(width, height)
  store.set(createState({ ...zIndexTrap, scene }))
  document.getElementById('root')?.remove()
  const container = document.createElement('div')
  container.id = 'root'
  document.body.append(container)
  await render(<App />, { container })
}

/** Changes the scene and waits until the browser has the new layout. */
export async function changeScene(scene: Scene) {
  await act(() => store.set({ scene }))
}
