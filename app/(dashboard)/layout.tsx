'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [userName, setUserName] = useState('')

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch('/api/me')
      if (res.ok) {
        const data = await res.json()
        setUserName(data.user.name)
      } else {
        router.push('/budget')
      }
    }
    fetchUser()
  }, [router])

  const isActive = (path: string) => pathname === path

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' })
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-[#be9e82]">
      <header className="bg-yellow-500 border-b border-yellow-500 px-6 py-4">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold">CoFi</h1>
            <div className="flex gap-2">
              <Link
                href="/budget"
                className={`font-semibold px-4 py-2 rounded transition-colors ${
                  isActive('/budget') ? 'bg-red-500 text-white' : 'hover:bg-red-200'
                }`}
              >
                Budget
              </Link>
              <Link
                href="/categories"
                className={`font-semibold px-4 py-2 rounded transition-colors ${
                  isActive('/categories') ? 'bg-red-500 text-white' : 'hover:bg-red-200'
                }`}
              >
                Categories
              </Link>
            </div>
          </div>

          <div className="font-semibold flex items-center gap-4">
            <span className="text-xl text-center text-black-500">{userName || 'Loading...'}</span>
            <button
              onClick={handleLogout}
              className="font-semibold px-4 py-2 text-red-600 hover:bg-red-50 rounded transition-colors"
            >
              Log Out
            </button>
          </div>
        </nav>
      </header>

      <main className="p-6">{children}</main>
    </div>
  )
}
