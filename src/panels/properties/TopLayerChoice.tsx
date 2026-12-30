import { topLayers, type ChildBox } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import { setTopLayer } from '../../state/property-commands.ts'
import { Note } from '../../ui/Note/Note.tsx'
import { ChoiceField } from './ChoiceField.tsx'
import { cssOptions } from './css-options.ts'

const notes = {
  dialog: 'topLayer.dialogNote',
  popover: 'topLayer.popoverNote',
} as const

/** Whether a box opens in front of the whole page, and as what. */
export function TopLayerChoice({ box: { id, topLayer } }: { box: ChildBox }) {
  const text = useText()
  return (
    <>
      <ChoiceField
        label={text('topLayer.field')}
        options={[
          { value: 'off', label: text('topLayer.off') },
          ...cssOptions(topLayers),
        ]}
        value={topLayer ?? 'off'}
        onChange={(value) => setTopLayer(id, value === 'off' ? null : value)}
      />
      {topLayer && <Note message={{ key: notes[topLayer] }} />}
    </>
  )
}
