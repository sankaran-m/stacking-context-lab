import { Collapsible } from '@base-ui/react/collapsible'
import { useId } from 'react'
import { assertDefined } from '../../engine/assert-defined.ts'
import { describeZIndex } from '../../engine/describe-z-index.ts'
import { stackBoxes } from '../../engine/paint-order.ts'
import {
  maxZIndex,
  optionCss,
  options,
  positions,
  type FoundBox,
  type ParentBox,
  type Scene,
} from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import {
  setAuto,
  setOption,
  setPosition,
  setZIndex,
} from '../../state/property-commands.ts'
import { Checkbox } from '../../ui/Checkbox/Checkbox.tsx'
import { Icon } from '../../ui/Icon/Icon.tsx'
import { Note } from '../../ui/Note/Note.tsx'
import { NumberField } from '../../ui/NumberField/NumberField.tsx'
import { Select } from '../../ui/Select/Select.tsx'
import { Tooltip } from '../../ui/Tooltip/Tooltip.tsx'
import { cssOptions } from './css-options.ts'
import { PortalChoice } from './PortalChoice.tsx'
import { Section } from './Section.tsx'
import { TopLayerChoice } from './TopLayerChoice.tsx'
import styles from './Stacking.module.scss'

interface StackingProps {
  scene: Scene
  found: FoundBox
}

export function Stacking({ scene, found }: StackingProps) {
  const text = useText()
  const noteId = useId()
  const { box, parent } = found
  const { id, zIndex } = box
  const stacked = stackBoxes(scene).find((other) => other.box.id === id)
  const { message, isWarning } = describeZIndex(
    assertDefined(stacked, `box ${id}`),
  )
  const isHeld = message.key === 'note.heldByParent'
  return (
    <Section title={text('properties.stacking')}>
      <Select
        property="position"
        value={box.position}
        options={cssOptions(positions)}
        disabled={box.topLayer !== null}
        onChange={(position) => setPosition(id, position)}
      />
      {box.topLayer && <Note message={{ key: 'topLayer.positionNote' }} />}
      <div className={styles.level}>
        <NumberField
          key={id}
          live
          property="z-index"
          value={zIndex}
          min={-maxZIndex}
          max={maxZIndex}
          pixelsPerStep={8}
          describedBy={noteId}
          onChange={(value) => setZIndex(id, value)}
        />
        <Checkbox
          property="auto"
          checked={zIndex === null}
          onChange={(isAuto) => setAuto(id, isAuto)}
        />
      </div>
      <Note
        id={noteId}
        message={message}
        kind={isWarning ? 'ignored' : isHeld ? 'context' : 'plain'}
      />
      <TopLayerChoice box={box} />
      {parent && <PortalChoice box={box} parent={parent} />}
      {!parent && <Options key={`options ${id}`} box={box} />}
    </Section>
  )
}

/** Closed at first, unless one of the options is on. */
function Options({ box }: { box: ParentBox }) {
  const text = useText()
  return (
    <Collapsible.Root
      defaultOpen={options.some((option) => box.options[option])}
    >
      <Collapsible.Trigger className={styles.trigger}>
        <Icon name="caret" />
        {text('properties.otherContexts')}
      </Collapsible.Trigger>
      <Collapsible.Panel className={styles.options}>
        {options.map((option) => (
          <Tooltip
            key={option}
            text={<code translate="no">{optionCss[option]}</code>}
          >
            <div>
              <Checkbox
                property={option}
                checked={box.options[option]}
                onChange={(isOn) => setOption(box.id, option, isOn)}
              />
            </div>
          </Tooltip>
        ))}
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
