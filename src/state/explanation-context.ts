import { createContext } from 'react'
import type { Explanation } from '../engine/explanation.ts'

/** Why the selected box is covered or not. Null when the Stage itself is selected. */
export const ExplanationContext = createContext<Explanation | null>(null)
