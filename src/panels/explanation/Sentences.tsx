import { Fragment } from 'react'
import type { Message } from '../../i18n/message.ts'
import { RichText } from '../../ui/RichText/RichText.tsx'

/** Several sentences as one paragraph. */
export function Sentences({ messages }: { messages: Message[] }) {
  return (
    <p>
      {messages.map((message, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          <RichText message={message} />
        </Fragment>
      ))}
    </p>
  )
}
