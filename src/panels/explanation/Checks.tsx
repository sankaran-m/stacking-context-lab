import type { Check } from '../../engine/describe-anchor.ts'
import { Icon } from '../../ui/Icon/Icon.tsx'
import { RichText } from '../../ui/RichText/RichText.tsx'
import styles from './Checks.module.scss'

/** What a fixed child should be able to do, and whether its parent lets it. */
export function Checks({ checks }: { checks: Check[] }) {
  return (
    <ul className={styles.checks}>
      {checks.map(({ hasPassed, title, detail }) => (
        <li
          key={title.key}
          className={hasPassed ? styles.passed : styles.failed}
        >
          <Icon name={hasPassed ? 'check' : 'no'} />
          <div>
            <h3 className={styles.title}>
              <RichText message={title} />
            </h3>
            <p>
              <RichText message={detail} />
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}
