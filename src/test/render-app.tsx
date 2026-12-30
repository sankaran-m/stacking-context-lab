import { flushSync } from 'react-dom'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import App from '../App.tsx'
import type { Scene } from '../engine/scene.ts'
import { fileOf } from '../scenes/scene-files.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { startHistory } from '../state/history.ts'
import { createState, store, type View } from '../state/store.ts'

/** Shows the whole app in a window of this size, with a scene of the test's choice. */
export async function renderApp({
  scene = zIndexTrap.scene,
  view = {},
  width = 1440,
  height = 900,
}: {
  scene?: Scene
  view?: Partial<View>
  width?: number
  height?: number
} = {}) {
  await page.viewport(width, height)
  const state = createState({ ...fileOf(scene), scene })
  store.set({ ...state, view: { ...state.view, ...view } })
  document.getElementById('root')?.remove()
  const container = document.createElement('div')
  container.id = 'root'
  document.body.append(container)
  await render(<App />, { container })
}

/** Changes the scene. The browser has the new layout when this returns. */
export function changeScene(scene: Scene) {
  flushSync(() => store.set({ scene, history: startHistory(scene) }))
}
