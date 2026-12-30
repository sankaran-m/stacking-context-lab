import { icons, type IconName } from './icons.ts'

const sizes: Partial<Record<IconName, number>> = {
  logo: 20,
  check: 14,
  no: 14,
  layers: 13,
  lock: 13,
  caret: 12,
  chevron: 12,
}

interface IconProps {
  name: IconName
  size?: number
}

/** Decorative. Give the control around it a name for screen readers. */
export function Icon({ name, size = sizes[name] ?? 16 }: IconProps) {
  const LucideIcon = icons[name]
  return <LucideIcon size={size} strokeWidth={1.75} aria-hidden="true" />
}
