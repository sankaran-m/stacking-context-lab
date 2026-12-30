import { Fragment, useEffect, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { listParts } from '../i18n/format.ts'
import { useText } from '../i18n/use-text.ts'
import { changeSession, store } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { Dialog } from '../ui/Dialog/Dialog.tsx'
import { compareShortcuts } from './shortcut-order.ts'
import {
  listShortcuts,
  runShortcut,
  subscribeToShortcuts,
  type Shortcut,
} from './shortcuts.ts'
import { useKeys } from './use-keys.ts'
import { useShortcuts } from './use-shortcuts.ts'
import styles from './ShortcutHelp.module.scss'

const helpShortcuts: Shortcut[] = [
  {
    label: 'shortcut.help',
    keys: ['?'],
    actions: { '?': () => changeSession({ helpOpen: true }) },
    anywhere: true,
  },
]

function handleKeyDown(event: KeyboardEvent) {
  if (!store.get().session.helpOpen) runShortcut(event)
}

/** Listens for shortcuts, and lists them in a dialog. */
export function ShortcutHelp() {
  const text = useText()
  const open = useApp((state) => state.session.helpOpen)
  const shortcuts = useSyncExternalStore(subscribeToShortcuts, listShortcuts)
  useShortcuts(helpShortcuts)

  useEffect(() => {
    // Capturing lets shortcuts work even where a control stops its own key presses.
    window.addEventListener('keydown', handleKeyDown, { capture: true })
    return () =>
      window.removeEventListener('keydown', handleKeyDown, { capture: true })
  }, [])

  return (
    <Dialog
      title={text('shortcut.help')}
      open={open}
      onOpenChange={(helpOpen) => changeSession({ helpOpen })}
    >
      <dl className={styles.list}>
        {shortcuts.toSorted(compareShortcuts).map(({ label, keys }) => (
          <div key={label} className={styles.row}>
            <dt>{text(label)}</dt>
            <dd>
              <Keys choices={keys} />
            </dd>
          </div>
        ))}
      </dl>
    </Dialog>
  )
}

/** Shows "Ctrl Z or Ctrl Shift Z", with each key as a button. */
function Keys({ choices }: { choices: string[] }) {
  const { i18n } = useTranslation()
  const readNames = useKeys()
  return listParts(i18n.language, choices, 'disjunction').map((part, index) =>
    part.type === 'element' ? (
      <Fragment key={index}>
        {readNames(part.value).map((name) => (
          <Fragment key={name}>
            <kbd translate="no">{name}</kbd>{' '}
          </Fragment>
        ))}
      </Fragment>
    ) : (
      // The browser provides these words in the language of the app.
      <span key={index} translate="no">
        {part.value}
      </span>
    ),
  )
}
