import { useText } from '../i18n/use-text.ts'
import { changeView } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { RichText } from '../ui/RichText/RichText.tsx'
import styles from './Introduction.module.scss'

/** What there is to see in the scene. */
export function Introduction() {
  const text = useText()
  const { lead, detail } = useApp((state) => state.file.introduction)
  const isOpen = useApp((state) => state.view.introductionOpen)
  return (
    <section
      className={styles.introduction}
      aria-label={text('panel.introduction')}
      data-open={isOpen ? '' : undefined}
    >
      <p className={styles.text}>
        <span className={styles.lead}>
          <RichText message={{ key: lead }} />
        </span>{' '}
        <span className={styles.detail}>
          <RichText message={{ key: detail }} />{' '}
        </span>
        <button
          type="button"
          className={styles.more}
          onClick={() => changeView({ introductionOpen: !isOpen })}
        >
          {text(isOpen ? 'scene.showLess' : 'scene.showMore')}
        </button>
      </p>
    </section>
  )
}
