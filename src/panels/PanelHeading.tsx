import styles from './PanelHeading.module.scss'

export function PanelHeading({ children }: { children: React.ReactNode }) {
  return <h2 className={styles.heading}>{children}</h2>
}
