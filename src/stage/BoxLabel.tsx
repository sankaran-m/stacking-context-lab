import type { StackedBox } from '../engine/paint-order.ts'
import { Icon } from '../ui/Icon.tsx'
import { RichText } from '../ui/RichText.tsx'
import styles from './BoxLabel.module.scss'

/** Screen readers get the name of the box instead. */
export function BoxLabel({ stacked }: { stacked: StackedBox }) {
  const { box, parent, zIndexApplies, createsContext } = stacked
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
        <RichText
          message={{
            key: hasNoEffect ? 'box.levelNoEffect' : 'box.level',
            values: { value: box.zIndex ?? 'auto' },
          }}
        />
      </span>
    </div>
  )
}
