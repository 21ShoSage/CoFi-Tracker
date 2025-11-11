'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
// ThemeToggle removed per UI request

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [userName, setUserName] = useState('')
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
    const fetchUser = async () => {
      const res = await fetch('/api/me', { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setUserName(data.user.name)
      } else {
        router.push('/login')
      }
    }
    fetchUser()
  }, [router])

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

  const isActive = (path: string) => pathname === path

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST', credentials: 'include' })
    router.push('/login')
  }

  return (
    <div className={`min-h-screen`}>
      <header className={`px-6 py-6 border-b ${isDark ? 'bg-black border-white' : 'bg-white border-black'}`}>
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>CoFi</h1>
            <div className="flex gap-2">
              <Link
                href="/budget"
                className={`font-semibold px-4 py-2 rounded transition-colors ${
                  isActive('/budget') ? 'bg-red-500 text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-red-200'
                }`}
              >
                Budget
              </Link>
              <Link
                href="/categories"
                className={`font-semibold px-4 py-2 rounded transition-colors ${
                  isActive('/categories') ? 'bg-red-500 text-white' : isDark ? 'hover:bg-gray-700' : 'hover:bg-red-200'
                }`}
              >
                Categories
              </Link>
            </div>
          </div>

          <div className="font-semibold flex items-center gap-2 mr-8">
            <span className={`text-xl text-center ${isDark ? 'text-gray-100' : 'text-gray-800'}`}>{userName || 'Loading...'}</span>
            <button
              onClick={handleLogout}
              className={`font-semibold px-4 py-2 rounded transition-colors ${isDark ? 'text-red-400 hover:bg-gray-700' : 'text-red-600 hover:bg-red-50'}`}
            >
              Log Out
            </button>
          </div>
        </nav>
      </header>

      <main className={`p-6 ${isDark ? 'bg-gray-900 text-white' : 'bg-white text-black'}`}>{children}</main>
    </div>
  )
}
