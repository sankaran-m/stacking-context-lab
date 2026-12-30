import type { Shortcut } from '../shell/shortcuts.ts'
import { duplicateBox, reorderBox } from '../state/box-commands.ts'
import { store } from '../state/store.ts'
import { findBoxId, focusBox } from './box-elements.ts'

/** Shortcuts without actions are listed for help. The Stage handles those keys itself. */
export const stageShortcuts: Shortcut[] = [
  {
    label: 'shortcut.duplicate',
    keys: ['Ctrl D'],
    actions: { 'Ctrl D': duplicateSelected },
  },
  { label: 'shortcut.delete', keys: ['Del'] },
  { label: 'shortcut.move', keys: ['Arrows'] },
  { label: 'shortcut.moveFar', keys: ['Shift Arrows'] },
  {
    label: 'shortcut.reorder',
    keys: ['[', ']'],
    actions: { '[': () => reorderSelected(-1), ']': () => reorderSelected(1) },
  },
  { label: 'shortcut.freeResize', keys: ['Shift drag'] },
]

/** The copy takes over keyboard focus from the original, so the next key acts on the copy. */
function duplicateSelected(event: KeyboardEvent) {
  const { selected } = store.get().view
  if (selected === null || event.repeat) return
  const copy = duplicateBox(selected)
  if (copy !== null && findBoxId(event.target) !== null) focusBox(copy)
}

function reorderSelected(by: -1 | 1) {
  const { selected } = store.get().view
  if (selected !== null) reorderBox(selected, by)
}
