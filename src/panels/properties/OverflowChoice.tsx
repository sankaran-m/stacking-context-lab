import { describeClipping } from '../../engine/clipping.ts'
import type { ParentBox } from '../../engine/scene.ts'
import { setClip } from '../../state/property-commands.ts'
import { Note } from '../../ui/Note/Note.tsx'
import { ChoiceField } from './ChoiceField.tsx'

/** Whether a box cuts off its content, and what that does. */
export function OverflowChoice({ box }: { box: ParentBox }) {
  return (
    <>
      <ChoiceField
        property="overflow"
        values={['visible', 'clip']}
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
