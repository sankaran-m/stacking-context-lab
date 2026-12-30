import styles from './HintLabel.module.scss'

/** Names an outline on the Stage, in the `--hint-color` that the outline sets. */
export function HintLabel({ children }: { children: string }) {
  return <span className={styles.label}>{children}</span>
}
