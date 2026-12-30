import type { StackedBox } from '../engine/paint-order.ts'
import { sizeOf } from '../engine/resize.ts'
import { useText } from '../i18n/use-text.ts'
import { useApp } from '../state/use-app.ts'
import { Icon } from '../ui/Icon/Icon.tsx'
import { RichText } from '../ui/RichText/RichText.tsx'
import styles from './BoxLabel.module.scss'

/** Screen readers get the name of the box instead. */
export function BoxLabel({ stacked }: { stacked: StackedBox }) {
  const { box, parent, zIndexApplies, createsContext } = stacked
  const text = useText()
  const isStretched = useApp(({ session }) => {
    const edges = session.geometry?.boxes[box.id]
    if (!edges || parent) return false
    const { width, height } = sizeOf(edges)
    return width > box.width + 0.5 || height > box.height + 0.5
  })
  const hasNoEffect = box.zIndex !== null && !zIndexApplies
  return (
    <div className={parent ? styles.child : styles.parent} aria-hidden="true">
      <span className={styles.title}>
        <span className={styles.name} translate="no">
          {box.name}
        </span>
        {createsContext && <Icon name="layers" />}
      </span>
      <span className={styles.values}>
        <span translate="no">{box.position}</span>
        {' · '}
        {box.topLayer ? (
          text('topLayer.name')
        ) : (
          <RichText
            message={{
              key: hasNoEffect ? 'box.levelNoEffect' : 'box.level',
              values: { value: box.zIndex ?? 'auto' },
            }}
          />
        )}
        {isStretched && ` · ${text('box.stretched')}`}
      </span>
    </div>
  )
}
