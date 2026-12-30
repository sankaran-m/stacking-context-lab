import { useRef } from 'react'
import { useText } from '../i18n/use-text.ts'
import type { SceneText } from '../scenes/scene-file.ts'
import { fileOf, nextFile, sceneFiles } from '../scenes/scene-files.ts'
import { openScene } from '../state/scene-commands.ts'
import { changeView } from '../state/store.ts'
import { useApp } from '../state/use-app.ts'
import { Button } from '../ui/Button/Button.tsx'
import { Icon } from '../ui/Icon/Icon.tsx'
import { RichText } from '../ui/RichText/RichText.tsx'
import { Select } from '../ui/Select/Select.tsx'
import styles from './Introduction.module.scss'

/** The menu of scenes, and what there is to see in this one or to remember from it. */
export function Introduction() {
  const text = useText()
  const file = useApp((state) => fileOf(state.scene))
  const isSolved = useApp(({ scene }) => fileOf(scene).isSolved(scene))
  const isOpen = useApp((state) => state.view.introductionOpen)
  const menu = useRef<HTMLButtonElement>(null)
  const next = nextFile(file)
  return (
    <section
      className={styles.introduction}
      aria-label={text('panel.introduction')}
      data-open={isOpen ? '' : undefined}
    >
      <div className={styles.controls}>
        <Select
          ref={menu}
          label={text('scene.menu')}
          value={file.scene.file}
          options={sceneFiles.map(({ scene, title }) => ({
            value: scene.file,
            label: text(title),
          }))}
          onChange={(file) => openScene(fileOf({ file }))}
        />
        {isSolved && next && (
          <Button
            variant="outline"
            onClick={() => {
              openScene(next)
              // The button is gone now, and keyboard focus would go with it.
              menu.current?.focus()
            }}
          >
            {text('scene.next')}
          </Button>
        )}
      </div>
      {/* Both texts take up space, so the Stage does not move when the scene is solved. */}
      <div className={styles.texts}>
        <SceneTextView text={file.introduction} hidden={isSolved} />
        <SceneTextView text={file.solved} hidden={!isSolved} isSolution />
      </div>
    </section>
  )
}

interface SceneTextViewProps {
  text: SceneText
  hidden: boolean
  isSolution?: boolean
}

function SceneTextView({
  text: { lead, detail },
  hidden,
  isSolution,
}: SceneTextViewProps) {
  const text = useText()
  const isOpen = useApp((state) => state.view.introductionOpen)
  return (
    <p
      className={isSolution ? styles.solution : styles.problem}
      data-hidden={hidden ? '' : undefined}
    >
      {isSolution && (
        <>
          <strong className={styles.solved}>
            <Icon name="check" />
            {text('scene.solved')}
          </strong>{' '}
        </>
      )}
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
  )
}
