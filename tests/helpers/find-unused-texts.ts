import ts from 'typescript'

/**
 * Finds the keys that no code uses. Code uses a key when it contains it as a string, or builds it
 * from the start of a template, as in `color.${name}`. Comments do not count.
 */
export function findUnusedTexts(keys: string[], sources: string[]) {
  const strings = new Set<string>()
  const groups = new Set<string>()
  for (const source of sources) collect(source, strings, groups)
  return keys
    .map((key) => key.replace(/_(one|other)$/, ''))
    .filter((key) => {
      const group = key.slice(0, key.lastIndexOf('.') + 1)
      return !strings.has(key) && !groups.has(group)
    })
}

function collect(source: string, strings: Set<string>, groups: Set<string>) {
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node)) strings.add(node.text)
    if (ts.isTemplateExpression(node)) groups.add(node.head.text)
    ts.forEachChild(node, visit)
  }
  const { Latest } = ts.ScriptTarget
  visit(ts.createSourceFile('code.tsx', source, Latest))
}
