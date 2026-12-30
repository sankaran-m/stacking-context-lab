import en from './en.json'

/** The standard tag for made-up English with accents. */
export const pseudoLanguage = 'en-XA'

const plain = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const accented = 'áƀçðéƒĝĥíĵķļɱñóþɋŕšţúṽŵẍýžÁƁÇÐÉƑĜĤÍĴĶĻṀÑÓÞɊŔŠŢÚṼŴẌÝŽ'

type Texts = { [key: string]: string | Texts }

/**
 * Accents every letter and doubles the most common ones, which makes a text about 40% longer.
 * Names, CSS and placeholders stay as they are.
 */
export function toPseudo(text: string) {
  return text.replace(
    /<b>.*?<\/b>|<css>.*?<\/css>|<\w+\/>|\{\{\w+\}\}|[a-z]/gi,
    (part) => {
      if (part.length > 1) return part
      const letter = accented[plain.indexOf(part)] ?? part
      return /[aeiouns]/i.test(part) ? letter + letter : letter
    },
  )
}

function convert(texts: Texts): Texts {
  return Object.fromEntries(
    Object.entries(texts).map(([key, value]) => [
      key,
      typeof value === 'string' ? toPseudo(value) : convert(value),
    ]),
  )
}

export const pseudo = convert(en)
