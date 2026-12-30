import type { i18n as I18n, TFunction } from 'i18next'
import { Trans, useTranslation } from 'react-i18next'
import { countOf, listParts } from '../../i18n/format.ts'
import type { Message } from '../../i18n/message.ts'
import styles from './RichText.module.scss'

interface TransProps {
  t: TFunction
  i18n: I18n
  i18nKey: string
  values?: Record<string, string | number>
  count?: number
  components: Record<string, React.ReactElement>
}

// `message.key` is already checked as `MessageKey`; widening avoids TS2590 on `Trans`.
const RichTrans = Trans as unknown as React.ComponentType<TransProps>

/** Shows a message with names in bold and CSS as code. */
export function RichText({ message }: { message: Message }) {
  const { t, i18n } = useTranslation()
  const { key, values, list = [] } = message
  const parts = listParts(i18n.language, list)
  return (
    <RichTrans
      t={t}
      i18n={i18n}
      i18nKey={key}
      values={values}
      count={countOf(message)}
      components={{
        b: <Name />,
        css: <Css />,
        names: <List parts={parts} as={Name} />,
        reasons: <List parts={parts} as={Css} />,
      }}
    />
  )
}

interface PartProps {
  children?: React.ReactNode
}

// translate="no" also stops the browser's own page translation from changing names and CSS.
function Name({ children }: PartProps) {
  return <strong translate="no">{children}</strong>
}

function Css({ children }: PartProps) {
  return (
    <code className={styles.css} translate="no">
      {children}
    </code>
  )
}

interface ListProps {
  parts: ReturnType<typeof listParts>
  as: React.ComponentType<PartProps>
}

function List({ parts, as: Part }: ListProps) {
  return parts.map(({ type, value }, index) =>
    type === 'element' ? <Part key={index}>{value}</Part> : value,
  )
}
