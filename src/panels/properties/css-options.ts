/** CSS values as options of a control. They are the same in every language. */
export function cssOptions<T extends string>(values: readonly T[]) {
  return values.map((value) => ({
    value,
    label: value,
    translate: 'no' as const,
  }))
}
