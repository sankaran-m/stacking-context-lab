import { useText } from '../i18n/use-text.ts'
import { PanelHeading } from './PanelHeading.tsx'

export function ExplanationPanel() {
  const text = useText()
  return <PanelHeading>{text('panel.explanation')}</PanelHeading>
}
