'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  
  const isActive = (path: string) => pathname === path
  
  const handleLogout = () => {
    localStorage.clear() // temporary logout
    alert('Logged out successfully!')
    router.push('/login') // redirect
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <nav className="flex items-center justify-between">
          {/* Left side - Logo and navigation */}
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold">CoFi</h1>
            <div className="flex gap-2">
              <Link 
                href="/dashboard"
                className={`px-4 py-2 rounded transition-colors ${
                  isActive('/dashboard') 
                    ? 'bg-black text-white' 
                    : 'hover:bg-gray-100'
                }`}
              >
                Dashboard
              </Link>
              <Link 
                href="/budget"
                className={`px-4 py-2 rounded transition-colors ${
                  isActive('/budget') 
                    ? 'bg-black text-white' 
                    : 'hover:bg-gray-100'
                }`}
              >
                Budget
              </Link>
              <Link 
                href="/categories"
                className={`px-4 py-2 rounded transition-colors ${
                  isActive('/categories') 
                    ? 'bg-black text-white' 
                    : 'hover:bg-gray-100'
                }`}
              >
                Categories
              </Link>
            </div>
          </div>
          
          {/* Right side - User info */}
          <div className="flex items-center gap-4">
            <span className="text-gray-700">Rinkumo</span>
            <button 
              onClick={handleLogout}
              className="px-4 py-2 text-red-600 hover:bg-red-50 rounded transition-colors"
            >
              Log Out
            </button>
          </div>
        </nav>
      </header>
      
      <main className="p-6">
        {children}
      </main>
    </div>
  )
}
