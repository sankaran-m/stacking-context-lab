import styles from './HintLabel.module.scss'

interface HintLabelProps {
  place?: 'topRight' | 'topLeft' | 'bottomRight'
  children: React.ReactNode
}

/** Names an outline on the Stage, in the `--hint-color` that the outline sets. */
export function HintLabel({ place = 'topRight', children }: HintLabelProps) {
  return (
    <span className={styles.label} data-place={place}>
      {children}
    </span>
  )
}
