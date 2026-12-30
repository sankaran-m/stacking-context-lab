/**
 * Finds files in one folder whose names, without their endings, differ only in upper and lower
 * case. Imports of such files break on some systems.
 */
export function findCaseClashes(files: string[]) {
  const spellings = new Map<string, Set<string>>()
  for (const file of files) {
    const name = file.replace(/(?<=[^/])\.[^/]*$/, '')
    const known = spellings.get(name.toLowerCase()) ?? new Set()
    spellings.set(name.toLowerCase(), known.add(name))
  }
  return [...spellings.values()]
    .filter((names) => names.size > 1)
    .map((names) => [...names].join(', '))
}
