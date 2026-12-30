import { useId } from 'react'
import { hasChildren } from '../../engine/relocate.ts'
import type { FoundBox, Scene } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import { useKeys } from '../../shell/use-keys.ts'
import {
  deleteBox,
  duplicateBox,
  moveLayer,
  reorderBox,
} from '../../state/box-commands.ts'
import { setColor } from '../../state/property-commands.ts'
import { ColorChoice } from '../../ui/ColorChoice/ColorChoice.tsx'
import { IconButton } from '../../ui/IconButton/IconButton.tsx'
import { Note } from '../../ui/Note/Note.tsx'
import { Select } from '../../ui/Select/Select.tsx'
import { NameField } from './NameField.tsx'
import { Section } from './Section.tsx'
import styles from './Identity.module.scss'

/** Stands for the Stage in the list of parents. No box has an empty id. */
const stage = ''

interface IdentityProps {
  scene: Scene
  found: FoundBox
}

/** Which box it is, where it is in the DOM, and what can be done with it as a whole. */
export function Identity({ scene, found }: IdentityProps) {
  const text = useText()
  const readNames = useKeys()
  const countId = useId()
  const { box, parent } = found
  const { id, name } = box
  const siblings = parent ? parent.children : scene.boxes
  const place = siblings.findIndex((sibling) => sibling.id === id)
  const label = (key: ActionKey) => text({ key, values: { name } })
  return (
    <Section>
      <div className={styles.row}>
        <NameField key={id} id={id} name={name} color={box.color} />
        <div className={styles.buttons}>
          <IconButton
            icon="copy"
            label={label('properties.duplicateBox')}
            tooltip={text('properties.duplicate')}
            shortcut={readNames('Ctrl D').join(' ')}
            onClick={() => duplicateBox(id)}
          />
          <IconButton
            icon="trash"
            variant="destructive"
            label={label('properties.deleteBox')}
            tooltip={text('properties.delete')}
            shortcut={readNames('Del').join(' ')}
            onClick={() => deleteBox(id)}
          />
        </div>
      </div>
      <div className={styles.row}>
        {hasChildren(box) ? (
          <Note
            id={countId}
            message={{
              key: 'properties.withChildren',
              values: { count: 'children' in box ? box.children.length : 0 },
            }}
          />
        ) : (
          <Select
            label={text('properties.parent')}
            value={parent?.id ?? stage}
            options={[
              { value: stage, label: text('stage.name') },
              ...scene.boxes
                .filter((other) => other.id !== id)
                .map((other) => ({
                  value: other.id,
                  label: other.name,
                  translate: 'no' as const,
                })),
            ]}
            onChange={(target) =>
              moveLayer(id, { side: 'inside', target: target || null })
            }
          />
        )}
        <div className={styles.buttons}>
          <IconButton
            icon="up"
            label={label('properties.moveEarlierBox')}
            tooltip={text('properties.moveEarlier')}
            shortcut="["
            disabled={place === 0}
            onClick={() => reorderBox(id, -1)}
          />
          <IconButton
            icon="down"
            label={label('properties.moveLaterBox')}
            tooltip={text('properties.moveLater')}
            shortcut="]"
            disabled={place === siblings.length - 1}
            onClick={() => reorderBox(id, 1)}
          />
        </div>
      </div>
      <ColorChoice
        value={box.color}
        onChange={(color) => setColor(id, color)}
      />
    </Section>
  )
}

type ActionKey =
  | 'properties.duplicateBox'
  | 'properties.deleteBox'
  | 'properties.moveEarlierBox'
  | 'properties.moveLaterBox'
