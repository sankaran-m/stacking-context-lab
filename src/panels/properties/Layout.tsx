import type { Edges } from '../../engine/geometry.ts'
import { sizeOf } from '../../engine/resize.ts'
import {
  maxStickyTop,
  sizeLimits,
  type FoundBox,
  type ParentBox,
} from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import {
  keepSize,
  setOffset,
  setSize,
  setStickyTop,
} from '../../state/property-commands.ts'
import { useApp } from '../../state/use-app.ts'
import { Button } from '../../ui/Button/Button.tsx'
import { Note } from '../../ui/Note/Note.tsx'
import { NumberField } from '../../ui/NumberField/NumberField.tsx'
import { DisplayChoice } from './DisplayChoice.tsx'
import { OverflowChoice } from './OverflowChoice.tsx'
import { Section } from './Section.tsx'
import styles from './Layout.module.scss'

export function Layout({ found }: { found: FoundBox }) {
  const text = useText()
  const { box, parent } = found
  const { id, position } = box
  const edges = useApp((state) => state.session.geometry?.boxes[id])
  const isStatic = position === 'static'
  const isSticky = position === 'sticky'
  const [minWidth, maxWidth] = sizeLimits[parent ? 'child' : 'parent'].width
  const [minHeight, maxHeight] = sizeLimits[parent ? 'child' : 'parent'].height
  return (
    <Section title={text('properties.layout')}>
      <div className={styles.fields} key={id}>
        <NumberField
          property={isSticky ? 'margin-x' : 'left'}
          value={box.x}
          disabled={isStatic}
          onChange={(value) => setOffset(id, 'x', value)}
        />
        <NumberField
          property={isSticky ? 'margin-y' : 'top'}
          value={box.y}
          disabled={isStatic}
          onChange={(value) => setOffset(id, 'y', value)}
        />
        <NumberField
          property="width"
          value={box.width}
          min={minWidth}
          max={maxWidth}
          onChange={(value) => setSize(id, 'width', value)}
        />
        <NumberField
          property="height"
          value={box.height}
          min={minHeight}
          max={maxHeight}
          onChange={(value) => setSize(id, 'height', value)}
        />
        {isSticky && (
          <NumberField
            property="top"
            value={box.stickyTop}
            min={0}
            max={maxStickyTop}
            onChange={(value) => setStickyTop(id, value)}
          />
        )}
      </div>
      {isStatic && <Note message={{ key: 'properties.staticNote' }} />}
      {isSticky && <Note message={{ key: 'properties.stickyNote' }} />}
      {!parent && edges && <Stretched box={box} edges={edges} />}
      {!parent && (
        <DisplayChoice
          id={id}
          value={box.display}
          label={text('properties.display')}
        />
      )}
      {!parent && <OverflowChoice box={box} />}
    </Section>
  )
}

/** Says that a parent is drawn larger than its own size, and offers to keep it that way. */
function Stretched({ box, edges }: { box: ParentBox; edges: Edges }) {
  const text = useText()
  const drawn = sizeOf(edges)
  const width = Math.round(drawn.width)
  const height = Math.round(drawn.height)
  if (width <= box.width && height <= box.height) return null
  return (
    <div className={styles.stretched}>
      <Note
        message={{ key: 'properties.stretched', values: { width, height } }}
      />
      <Button variant="outline" onClick={() => keepSize(box.id)}>
        {text('properties.keepSize')}
      </Button>
    </div>
  )
}
