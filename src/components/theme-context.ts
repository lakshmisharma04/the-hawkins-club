import { createContext } from 'react'
import type { ThemeMode } from '../types'

export type ThemeContextValue = {
  theme: ThemeMode
  toggleTheme: () => void
  storageWarning: string
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggleTheme: () => undefined,
  storageWarning: '',
})
