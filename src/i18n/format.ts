import type { i18n as I18n } from 'i18next'
import type { Message } from './message.ts'

/** The parts of a list with the words between them, such as "A", ", ", "B", ", and ", "C". */
export function listParts(
  language: string,
  items: string[],
  type: 'conjunction' | 'disjunction' = 'conjunction',
) {
  return new Intl.ListFormat(language, { type }).formatToParts(items)
}

/** For places that only take plain text, such as `aria-label`. Everywhere else, use RichText. */
export function toPlainText(i18n: I18n, { key, values, list }: Message) {
  const template = i18n.t(key, {
    count: countOf({ values, list }),
    skipInterpolation: true,
  })
  const joined = list
    ? listParts(i18n.language, list)
        .map((part) => part.value)
        .join('')
    : ''
  // One pass over the template, so a name that looks like a tag or placeholder stays as typed.
  return template.replace(
    /<\/?(?:b|css)>|<(?:names|reasons)\/>|\{\{(\w+)\}\}/g,
    (part, name?: string) => {
      if (name) return String(values?.[name] ?? '')
      return part.endsWith('/>') ? joined : ''
    },
  )
}

export function countOf({ values, list }: Pick<Message, 'values' | 'list'>) {
  if (list) return list.length
  return typeof values?.count === 'number' ? values.count : undefined
}
