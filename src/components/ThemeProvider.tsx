import { useContext, useLayoutEffect, useState, type ReactNode } from 'react'
import type { ThemeMode } from '../types'
import { ThemeContext } from './theme-context'

function getStoredTheme(): { theme: ThemeMode; warning: string } {
  try {
    const storedTheme = window.localStorage.getItem('hawkins-theme')
    return {
      theme: storedTheme === 'light' ? 'light' : 'dark',
      warning: '',
    }
  } catch {
    return {
      theme: 'dark',
      warning: 'Theme preference storage is unavailable in this browser.',
    }
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(getStoredTheme)
  const [theme, setTheme] = useState<ThemeMode>(initial.theme)
  const [storageWarning, setStorageWarning] = useState(initial.warning)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    try {
      window.localStorage.setItem('hawkins-theme', nextTheme)
      setStorageWarning('')
    } catch {
      setStorageWarning('Theme changed for this session but could not be saved.')
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, storageWarning }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function ThemeToggle() {
  const { theme, toggleTheme, storageWarning } = useContext(ThemeContext)
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <>
      <button
        type="button"
        className="theme-toggle"
        onClick={toggleTheme}
        aria-label={`Switch to ${nextTheme} mode`}
        aria-pressed={theme === 'light'}
      >
        <span aria-hidden="true">{theme === 'dark' ? '☼' : '☾'}</span>
        <span>{theme === 'dark' ? 'Light' : 'Dark'} mode</span>
      </button>
      {storageWarning ? <span className="theme-storage-warning" role="status">{storageWarning}</span> : null}
    </>
  )
}
