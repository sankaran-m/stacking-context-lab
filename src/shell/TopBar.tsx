import { useText } from '../i18n/use-text.ts'
import { redo, undo } from '../state/commands.ts'
import { resetScene } from '../state/scene-commands.ts'
import { changeSession, changeView, store } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { Icon } from '../ui/Icon/Icon.tsx'
import { IconButton } from '../ui/IconButton/IconButton.tsx'
import type { Shortcut } from './shortcuts.ts'
import { useKeys } from './use-keys.ts'
import { useShortcuts } from './use-shortcuts.ts'
import styles from './TopBar.module.scss'

/** The same in every language. */
const appTitle = 'Stacking Context Lab'

const shortcuts: Shortcut[] = [
  {
    label: 'shortcut.undoRedo',
    keys: ['Ctrl Z', 'Ctrl Shift Z'],
    actions: { 'Ctrl Z': undo, 'Ctrl Shift Z': redo, 'Ctrl Y': redo },
  },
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
  const canUndo = useApp((state) => state.history.past.length > 0)
  const canRedo = useApp((state) => state.history.future.length > 0)
  useShortcuts(shortcuts)
  return (
    <header className={styles.bar}>
      <span className={styles.logo}>
        <Icon name="logo" />
      </span>
      <h1 className={styles.title} translate="no">
        {appTitle}
      </h1>
      <div className={styles.actions}>
        <IconButton
          icon="undo"
          label={text('shell.undo')}
          shortcut={readNames('Ctrl Z').join(' ')}
          disabled={!canUndo}
          onClick={undo}
        />
        <IconButton
          icon="redo"
          label={text('shell.redo')}
          shortcut={readNames('Ctrl Shift Z').join(' ')}
          disabled={!canRedo}
          onClick={redo}
        />
        <IconButton
          icon="reset"
          label={text('shell.reset')}
          onClick={resetScene}
        />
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
