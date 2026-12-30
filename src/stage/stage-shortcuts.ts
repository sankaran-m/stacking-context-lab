import type { Shortcut } from '../shell/shortcuts.ts'
import { duplicateBox, reorderBox } from '../state/box-commands.ts'
import { store } from '../state/store.ts'
import {
  toggle3d,
  toggleContexts,
  zoomIn,
  zoomOut,
  zoomToFit,
} from '../state/view-commands.ts'
import { findBoxId, focusBox } from './box-elements.ts'

const is2d = () => !store.get().session.is3d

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
  {
    label: 'shortcut.switchView',
    keys: ['3'],
    anywhere: true,
    actions: { '3': toggle3d },
  },
  {
    label: 'shortcut.showContexts',
    keys: ['O'],
    anywhere: true,
    when: is2d,
    actions: { O: toggleContexts },
  },
  {
    label: 'shortcut.zoom',
    keys: ['Ctrl +', 'Ctrl -'],
    when: is2d,
    actions: { 'Ctrl +': zoomIn, 'Ctrl =': zoomIn, 'Ctrl -': zoomOut },
  },
  {
    label: 'shortcut.zoomFit',
    keys: ['Ctrl 0'],
    when: is2d,
    actions: { 'Ctrl 0': zoomToFit },
  },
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
