import { describeClipping } from '../../engine/clipping.ts'
import type { ParentBox } from '../../engine/scene.ts'
import { setClip } from '../../state/property-commands.ts'
import { Note } from '../../ui/Note/Note.tsx'
import { ChoiceField } from './ChoiceField.tsx'
import { cssOptions } from './css-options.ts'

const property = 'overflow'
const options = cssOptions(['visible', 'clip'])

/** Whether a box cuts off its content, and what that does. */
export function OverflowChoice({ box }: { box: ParentBox }) {
  return (
    <>
      <ChoiceField
        property={property}
        label={property}
        options={options}
        value={box.clip ? 'clip' : 'visible'}
        onChange={(value) => setClip(box.id, value === 'clip')}
      />
      {box.clip &&
        describeClipping(box).map((message) => (
          <Note key={message.key} message={message} />
        ))}
    </>
  )
}
