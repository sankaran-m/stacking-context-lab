import type { ChildBox, ParentBox } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import { setPortal } from '../../state/property-commands.ts'
import { Note } from '../../ui/Note/Note.tsx'
import { ChoiceField } from './ChoiceField.tsx'

/** Lets a child render at the end of the Stage canvas instead of inside its parent. */
export function PortalChoice({
  box,
  parent,
}: {
  box: ChildBox
  parent: ParentBox
}) {
  const text = useText()
  const isLocked = box.topLayer !== null
  const isOn = Boolean(box.portal) && !isLocked
  return (
    <>
      <ChoiceField
        label={text('portal.field')}
        options={[
          { value: 'off', label: text('portal.off') },
          { value: 'on', label: text('portal.on') },
        ]}
        value={isOn ? 'on' : 'off'}
        disabled={isLocked}
        onChange={(value) => setPortal(box.id, value === 'on')}
      />
      {isLocked && <Note message={{ key: 'portal.topLayerNote' }} />}
      {isOn && (
        <Note
          message={{ key: 'portal.note', values: { parent: parent.name } }}
        />
      )}
      {isOn && box.position === 'static' && (
        <Note message={{ key: 'portal.staticNote' }} />
      )}
    </>
  )
}
