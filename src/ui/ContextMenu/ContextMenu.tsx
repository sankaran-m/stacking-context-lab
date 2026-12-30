import { useMemo } from 'react'
import { Menu } from '@base-ui/react/menu'
import { Icon } from '../Icon/Icon.tsx'
import type { IconName } from '../Icon/icons.ts'
import styles from './ContextMenu.module.scss'

export type MenuEntry =
  | {
      type: 'item'
      id: string
      label: string
      icon?: IconName
      disabled?: boolean
      destructive?: boolean
      translate?: 'no'
      onSelect: () => void
    }
  | {
      type: 'checkbox'
      id: string
      label: string
      checked: boolean
      disabled?: boolean
      translate?: 'no'
      onSelect: () => void
    }
  | {
      type: 'submenu'
      id: string
      label: string
      icon?: IconName
      disabled?: boolean
      items: MenuEntry[]
    }
  | { type: 'separator'; id: string }

interface ContextMenuProps {
  open: boolean
  point: { x: number; y: number } | null
  anchor: HTMLElement | null
  items: MenuEntry[]
  finalFocus: boolean | (() => HTMLElement | boolean)
  onOpenChange: (open: boolean) => void
}

function pointAnchor(x: number, y: number) {
  return {
    getBoundingClientRect: () => new DOMRect(x, y, 0, 0),
  }
}

/** Shared context menu rendered in a Base UI portal outside the Stage frame. */
export function ContextMenu({
  open,
  point,
  anchor,
  items,
  finalFocus,
  onOpenChange,
}: ContextMenuProps) {
  const target = useMemo(
    () => (point ? pointAnchor(point.x, point.y) : anchor),
    [point, anchor],
  )
  return (
    <Menu.Root
      open={open}
      modal={false}
      onOpenChange={(next) => onOpenChange(next)}
    >
      <Menu.Portal>
        <Menu.Positioner
          className={styles.positioner}
          anchor={target}
          side="bottom"
          align="start"
          collisionPadding={8}
        >
          <Menu.Popup className={styles.popup} finalFocus={finalFocus}>
            <MenuEntries items={items} />
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function MenuEntries({ items }: { items: MenuEntry[] }) {
  return items.map((entry) => {
    if (entry.type === 'separator') {
      return <Menu.Separator key={entry.id} className={styles.separator} />
    }
    if (entry.type === 'checkbox') {
      return (
        <Menu.CheckboxItem
          key={entry.id}
          className={styles.item}
          checked={entry.checked}
          disabled={entry.disabled}
          onClick={entry.onSelect}
        >
          <span className={styles.lead}>
            <span className={styles.check}>
              <Menu.CheckboxItemIndicator>
                <Icon name="check" />
              </Menu.CheckboxItemIndicator>
            </span>
            <span className={styles.label} translate={entry.translate}>
              {entry.label}
            </span>
          </span>
        </Menu.CheckboxItem>
      )
    }
    if (entry.type === 'submenu') {
      return (
        <Menu.SubmenuRoot key={entry.id}>
          <Menu.SubmenuTrigger
            className={styles.item}
            disabled={entry.disabled}
          >
            <span className={styles.lead}>
              {entry.icon && <Icon name={entry.icon} />}
              <span className={styles.label}>{entry.label}</span>
            </span>
            <Icon name="caret" />
          </Menu.SubmenuTrigger>
          <Menu.Portal>
            <Menu.Positioner
              className={styles.positioner}
              side="inline-end"
              align="start"
              sideOffset={4}
              collisionPadding={8}
            >
              <Menu.Popup className={styles.popup}>
                <MenuEntries items={entry.items} />
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.SubmenuRoot>
      )
    }
    return (
      <Menu.Item
        key={entry.id}
        className={styles.item}
        data-destructive={entry.destructive ? '' : undefined}
        disabled={entry.disabled}
        onClick={entry.onSelect}
      >
        <span className={styles.lead}>
          {entry.icon && <Icon name={entry.icon} />}
          <span className={styles.label} translate={entry.translate}>
            {entry.label}
          </span>
        </span>
      </Menu.Item>
    )
  })
}
