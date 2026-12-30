import type { Fix } from '../../engine/fixes.ts'
import { useText } from '../../i18n/use-text.ts'
import { runFix } from '../../state/run-fix.ts'
import { Button } from '../../ui/Button/Button.tsx'
import { RichText } from '../../ui/RichText/RichText.tsx'
import styles from './Fixes.module.scss'

/** Buttons for changes that are known to work. */
export function Fixes({ fixes }: { fixes: Fix[] }) {
  const text = useText()
  if (fixes.length === 0) return null
  return (
    <div className={styles.fixes}>
      {fixes.map((fix) => (
        <Button
          key={text(fix.label)}
          variant="outline"
          onClick={(event) => {
            const button = event.currentTarget
            const view = button.closest<HTMLElement>('[role="tabpanel"]')
            runFix(fix)
            // The fix is not needed any more, and keyboard focus would leave with its button.
            if (!button.isConnected) view?.focus({ preventScroll: true })
          }}
        >
          <span>
            <RichText message={fix.label} />
          </span>
        </Button>
      ))}
    </div>
  )
}
