import { useText } from '../i18n/use-text.ts'
import { changeSession, changeView, store } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { Icon } from '../ui/Icon.tsx'
import { IconButton } from '../ui/IconButton.tsx'
import type { Shortcut } from './shortcuts.ts'
import { useKeys } from './use-keys.ts'
import { useShortcuts } from './use-shortcuts.ts'
import styles from './TopBar.module.scss'

/** The same in every language. */
const appTitle = 'Stacking Context Lab'

const panelShortcuts: Shortcut[] = [
  {
    label: 'shortcut.togglePanels',
    keys: ['Ctrl \\'],
    actions: {
      'Ctrl \\': (event) => {
        if (!event.repeat) togglePanels()
      },
    },
  },
]

function togglePanels() {
  changeView({ panelsHidden: !store.get().view.panelsHidden })
}

export function TopBar() {
  const text = useText()
  const readNames = useKeys()
  const panelsHidden = useApp((state) => state.view.panelsHidden)
  useShortcuts(panelShortcuts)
  return (
    <header className={styles.bar}>
      <span className={styles.logo}>
        <Icon name="logo" />
      </span>
      <h1 className={styles.title} translate="no">
        {appTitle}
      </h1>
      <div className={styles.actions}>
        <span className={styles.panels}>
          <IconButton
            icon="panels"
            label={text(panelsHidden ? 'shell.showPanels' : 'shell.hidePanels')}
            shortcut={readNames('Ctrl \\').join(' ')}
            onClick={togglePanels}
          />
        </span>
        <IconButton
          icon="help"
          label={text('shortcut.help')}
          shortcut="?"
          onClick={() => changeSession({ helpOpen: true })}
        />
      </div>
    </header>
  )
}
