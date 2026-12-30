/**
 * Returns a value that can only be missing if our own code is wrong, such as the position of a box
 * on the Stage. Handle the missing value instead wherever it can really happen.
 */
export function assertDefined<Value>(
  value: Value | null | undefined,
  what: string,
): Value {
  if (value === null || value === undefined) throw new Error(`Missing ${what}`)
  return value
}
