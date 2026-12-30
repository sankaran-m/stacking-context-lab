import { createContext } from 'react'

/** True inside a toolbar, where buttons share one tab stop and arrow keys move between them. */
export const ToolbarContext = createContext(false)
