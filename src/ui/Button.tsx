import { Button as BaseButton } from '@base-ui/react/button'
import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import { use } from 'react'
import { Icon } from './Icon.tsx'
import type { IconName } from './icons.ts'
import { ToolbarContext } from './toolbar-context.ts'
import styles from './Button.module.scss'

export interface ButtonProps extends Omit<
  React.ComponentProps<'button'>,
  'className' | 'style'
> {
  variant?: 'ghost' | 'outline' | 'primary' | 'destructive'
  icon?: IconName
  /** For buttons that stay on or off. */
  pressed?: boolean
}

export function Button({
  variant = 'ghost',
  icon,
  pressed,
  children,
  ...props
}: ButtonProps) {
  // A disabled button keeps its focus and tooltip, so people can find out why it is disabled.
  const Base = use(ToolbarContext) ? BaseToolbar.Button : BaseButton
  return (
    <Base
      {...props}
      focusableWhenDisabled
      aria-pressed={pressed}
      className={styles.button}
      data-variant={variant}
      data-icon-only={children ? undefined : ''}
    >
      {icon && <Icon name={icon} />}
      {children}
    </Base>
  )
}
