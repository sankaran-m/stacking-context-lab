import type { MessageKey } from '../../i18n/message.ts'
import { useText } from '../../i18n/use-text.ts'
import { Title } from './Title.tsx'

/** Says what to do to see something here. */
export function NothingSelected({ hint }: { hint: MessageKey }) {
  const text = useText()
  return (
    <>
      <Title message={{ key: 'explain.nothingSelected' }} />
      <p>{text(hint)}</p>
    </>
  )
}
