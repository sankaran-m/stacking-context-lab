const banned = {
  'em dash': /\u2014|&(mdash|#8212);/u,
  emoji: /\p{Emoji_Presentation}|\p{Extended_Pictographic}|\uFE0F/u,
  'filler character': /\u1E8B/u,
}

/** Finds characters that never belong in this project, with the line each one is on. */
export function findBanned(text: string) {
  return text.split('\n').flatMap((line, index) =>
    Object.entries(banned)
      .filter(([, pattern]) => pattern.test(line))
      .map(([name]) => `line ${index + 1}: ${name}`),
  )
}
