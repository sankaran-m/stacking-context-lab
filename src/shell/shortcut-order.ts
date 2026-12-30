import type { MessageKey } from '../i18n/message.ts'

type NameOf<Key> = Key extends `shortcut.${infer Name}` ? Name : never
type ShortcutName = NameOf<MessageKey>

/** Features register their shortcuts in any order. Help lists them in this one. */
export const shortcutOrder: readonly ShortcutName[] = [
  'undoRedo',
  'duplicate',
  'delete',
  'move',
  'moveFar',
  'reorder',
  'rename',
  'freeResize',
  'switchView',
  'showContexts',
  'zoom',
  'zoomFit',
  'togglePanels',
  'help',
]

/** Sorts by the order above. A label that is not in it comes last. */
export function compareShortcuts(
  a: { label: string },
  b: { label: string },
): number {
  return placeOf(a.label) - placeOf(b.label)
}

function placeOf(label: string) {
  const [group, name] = label.split('.')
  const place =
    group === 'shortcut'
      ? shortcutOrder.findIndex((ordered) => ordered === name)
      : -1
  return place === -1 ? shortcutOrder.length : place
}
