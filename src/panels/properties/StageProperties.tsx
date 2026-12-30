import type { Display } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import { Note } from '../../ui/Note/Note.tsx'
import { DisplayChoice } from './DisplayChoice.tsx'
import { Section } from './Section.tsx'

export function StageProperties({ display }: { display: Display }) {
  const text = useText()
  return (
    <Section title={text('stage.name')}>
      <Note message={{ key: 'properties.stageNote' }} />
      <DisplayChoice
        id={null}
        value={display}
        label={text('properties.stageDisplay')}
      />
      <Note message={{ key: 'properties.stageFlexNote' }} />
    </Section>
  )
}
