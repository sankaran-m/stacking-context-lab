import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import styles from './Tabs.module.scss'

interface TabsProps<T extends string> {
  value: T
  onChange: (value: T) => void
  className?: string
  children: React.ReactNode
}

/** Holds a TabList and one TabPanel for each tab, in any layout. */
export function Tabs<T extends string>({ onChange, ...props }: TabsProps<T>) {
  return <BaseTabs.Root {...props} onValueChange={onChange} />
}

interface TabListProps<T extends string> {
  /** The name of the whole group, for screen readers. */
  label: string
  tabs: { value: T; label: string }[]
}

export function TabList<T extends string>({ label, tabs }: TabListProps<T>) {
  return (
    <BaseTabs.List aria-label={label} className={styles.list}>
      {tabs.map((tab) => (
        <BaseTabs.Tab key={tab.value} value={tab.value} className={styles.tab}>
          {tab.label}
        </BaseTabs.Tab>
      ))}
    </BaseTabs.List>
  )
}

interface TabPanelProps {
  value: string
  className?: string
  children: React.ReactNode
}

/** Stays mounted while hidden, so it keeps its scroll position and open sections. */
export function TabPanel(props: TabPanelProps) {
  return <BaseTabs.Panel {...props} keepMounted />
}
