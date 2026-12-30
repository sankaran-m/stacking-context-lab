import { icons, type IconName } from './icons'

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
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}
