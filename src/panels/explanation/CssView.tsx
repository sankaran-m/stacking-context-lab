import { cssLines, ignoredNote } from '../../engine/css-lines.ts'
import { findBox } from '../../engine/scene.ts'
import { useApp } from '../../state/use-app.ts'
import { NothingSelected } from './NothingSelected.tsx'
import { Title } from './Title.tsx'
import styles from './CssView.module.scss'

/** The CSS of the selected box, with the size it is drawn at. */
export function CssView() {
  const scene = useApp((state) => state.session.measured)
  const geometry = useApp((state) => state.session.geometry)
  const selected = useApp((state) => state.view.selected)
  const found =
    scene && selected !== null ? findBox(scene, selected) : undefined
  if (!scene || !geometry || !found) {
    return <NothingSelected hint="explain.selectForCss" />
  }
  const { id, name } = found.box
  return (
    <>
      <Title message={{ key: 'explain.cssFor', values: { name } }} />
      <pre className={styles.code} translate="no">
        {cssLines(scene, geometry, id).map(({ css, isIgnored }) => (
          <code key={css}>
            {css}
            {isIgnored && (
              <span className={styles.ignored}> {ignoredNote}</span>
            )}
            {'\n'}
          </code>
        ))}
      </pre>
    </>
  )
}
