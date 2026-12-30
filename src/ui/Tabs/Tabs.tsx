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
  /** Shares the full width between the tabs. */
  fill?: boolean
}

export function TabList<T extends string>({
  label,
  tabs,
  fill,
}: TabListProps<T>) {
  return (
    <BaseTabs.List
      aria-label={label}
      className={styles.list}
      data-fill={fill ? '' : undefined}
    >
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
  /** Turns the panel into a region with this name, for a layout that shows all panels at once. */
  region?: string
  className?: string
  ref?: React.Ref<HTMLDivElement>
  children: React.ReactNode
}

/** Stays mounted while hidden, so it keeps its scroll position and open sections. */
export function TabPanel({ region, className, ...props }: TabPanelProps) {
  const alwaysShown = region && {
    role: 'region',
    'aria-label': region,
    'aria-labelledby': undefined,
    hidden: false,
    inert: false,
    tabIndex: undefined,
  }
  return (
    <BaseTabs.Panel
      {...props}
      className={[styles.panel, className].filter(Boolean).join(' ')}
      {...alwaysShown}
      keepMounted
    />
  )
}
