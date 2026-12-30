/** A CSS property is shown as it is in every language. Any other label comes from the catalogue. */
export type FieldLabelProps =
  { property: string; label?: never } | { label: string; property?: never }

export function FieldLabel({ property, label }: FieldLabelProps) {
  return property ? <span translate="no">{property}</span> : label
}
