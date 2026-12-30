import { cssLines, cssText, ignoredNote } from '../../engine/css-lines.ts'
import { findBox, isPortaled } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import { copyText } from '../../state/copy.ts'
import { useApp } from '../../state/use-app.ts'
import { Button } from '../../ui/Button/Button.tsx'
import { Note } from '../../ui/Note/Note.tsx'
import { NothingSelected } from './NothingSelected.tsx'
import { Title } from './Title.tsx'
import styles from './CssView.module.scss'

/** How a real page opens the box, and why the lab does it in another way. */
const topLayerNotes = {
  dialog: 'topLayer.dialogCss',
  popover: 'topLayer.popoverCss',
} as const

/** The CSS of the selected box, with the size it is drawn at. */
export function CssView() {
  const text = useText()
  const scene = useApp((state) => state.session.measured)
  const geometry = useApp((state) => state.session.geometry)
  const selected = useApp((state) => state.view.selected)
  const found =
    scene && selected !== null ? findBox(scene, selected) : undefined
  if (!scene || !geometry || !found) {
    return <NothingSelected hint="explain.selectForCss" />
  }
  const { id, name, topLayer } = found.box
  const lines = cssLines(scene, geometry, id)
  return (
    <>
      <Title message={{ key: 'explain.cssFor', values: { name } }} />
      <pre className={styles.code} translate="no">
        {lines.map(({ css, isIgnored }) => (
          <code key={css}>
            {css}
            {isIgnored && (
              <span className={styles.ignored}> {ignoredNote}</span>
            )}
            {'\n'}
          </code>
        ))}
      </pre>
      <Button
        variant="outline"
        icon="copy"
        onClick={() => void copyText(cssText(lines), 'message.cssCopied')}
      >
        {text('explain.copyCss')}
      </Button>
      {topLayer && <Note message={{ key: topLayerNotes[topLayer] }} />}
      {found.parent && isPortaled(found.box) && (
        <Note
          message={{
            key: 'portal.cssNote',
            values: { parent: found.parent.name },
          }}
        />
      )}
    </>
  )
}
