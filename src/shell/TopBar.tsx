import { exportHtml } from '../engine/export-html.ts'
import { useText } from '../i18n/use-text.ts'
import { fileOf } from '../scenes/scene-files.ts'
import { redo, undo } from '../state/commands.ts'
import { copyText } from '../state/copy.ts'
import { resetScene } from '../state/scene-commands.ts'
import { changeSession, changeView, store } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { Icon } from '../ui/Icon/Icon.tsx'
import { IconButton } from '../ui/IconButton/IconButton.tsx'
import type { Shortcut } from './shortcuts.ts'
import { toggleTheme, useIsDark } from './theme.ts'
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
  const isDark = useIsDark()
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
          icon={isDark ? 'sun' : 'moon'}
          label={text(isDark ? 'shell.lightTheme' : 'shell.darkTheme')}
          onClick={toggleTheme}
        />
        <IconButton
          variant="primary"
          icon="code"
          text={text('shell.copyHtml')}
          label={text('shell.copyHtml')}
          tooltip={text('shell.copyHtmlHint')}
          onClick={() => {
            const { scene, session } = store.get()
            if (!session.geometry) return
            const title = text(fileOf(scene).title)
            void copyText(
              exportHtml(scene, session.geometry, title),
              'message.htmlCopied',
            )
          }}
        />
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
