import styles from './Section.module.scss'

interface SectionProps {
  title?: string
  children: React.ReactNode
}

export function Section({ title, children }: SectionProps) {
  return (
    <div className={styles.section}>
      {title && <h2 className={styles.title}>{title}</h2>}
      {children}
    </div>
  )
}
