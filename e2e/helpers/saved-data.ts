import type { Page } from '@playwright/test'
import type { Scene } from '../../src/engine/scene.ts'
import { zIndexTrap } from '../../src/scenes/z-index-trap.ts'
import { storageKey, type SavedData } from '../../src/state/saving.ts'
import { createState } from '../../src/state/store.ts'

/** Opens the lab as if this text had been saved there before. */
export async function openSaved(page: Page, text: string, address = './') {
  await page.addInitScript(
    ([key, value]) => {
      // This runs for every load, but only the first one starts from the text.
      if (localStorage.getItem(key!) === null)
        localStorage.setItem(key!, value!)
    },
    [storageKey, text],
  )
  await page.goto(address)
}

export function openScene(page: Page, scene: Scene, address?: string) {
  return openSaved(page, JSON.stringify({ scene, view: {} }), address)
}

/** What the lab has saved, or what it starts with if nothing was saved yet. */
export async function readSaved(page: Page): Promise<SavedData> {
  const text = await page.evaluate(
    (key) => localStorage.getItem(key),
    storageKey,
  )
  if (text === null) return createState(zIndexTrap)
  return JSON.parse(text) as SavedData
}
