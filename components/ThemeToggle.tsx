"use client"

import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

export default function ThemeToggle({ inline }: { inline?: boolean } = {}) {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('theme')
      if (stored) return stored === 'dark'
      return typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      if (isDark) {
        document.documentElement.classList.add('dark')
        localStorage.setItem('theme', 'dark')
      } else {
        document.documentElement.classList.remove('dark')
        localStorage.setItem('theme', 'light')
      }
    } catch (e) {
      // ignore
    }
  }, [isDark])
  // Hide floating toggle on dashboard paths when inline toggle is used in header
  // Always show floating toggle by default. Use `inline` prop for header placement.

  if (inline) {
    return (
      <button
        onClick={() => setIsDark(prev => !prev)}
        aria-label="Toggle theme"
        title={isDark ? 'Switch to light' : 'Switch to dark'}
        className="p-2 rounded ml-3"
        style={{ background: 'transparent', color: 'var(--foreground)' }}
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    )
  }

  // no early-return; always render floating toggle when not inline

  return (
    <div className="fixed top-3 right-3 z-50">
      <button
        onClick={() => setIsDark(prev => !prev)}
        aria-label="Toggle theme"
        title={isDark ? 'Switch to light' : 'Switch to dark'}
        className="p-2 rounded"
        style={{ background: 'var(--card)', color: 'var(--foreground)', opacity: 0.95 }}
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    </div>
  )
}
