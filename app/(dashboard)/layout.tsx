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
    <div className="min-h-screen bg-[#be9e82]">
      <header className="bg-yellow-500 border-b border-yellow-500 px-6 py-4">
        <nav className="flex items-center justify-between">
          {/* Left side - Logo and navigation */}
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold">CoFi</h1>
            <div className="flex gap-2">
              <Link 
                href="/budget"
                className={`font-semibold px-4 py-2 rounded transition-colors ${
                  isActive('/budget') 
                    ? 'bg-red-500 text-white' 
                    : 'hover:bg-red-200'
                }`}
              >
                {/*Dashboard
              </Link>
              <Link 
                href="/budget"
                className={`px-4 py-2 rounded transition-colors ${
                  isActive('/budget') 
                    ? 'bg-red-500 text-white' 
                    : 'hover:bg-gray-100'
                }`} */}
                Dashboard
              </Link>
              <Link 
                href="/categories"
                className={`font-semibold px-4 py-2 rounded transition-colors ${
                  isActive('/categories') 
                    ? 'bg-red-500 text-white' 
                    : 'hover:bg-red-200'
                }`}
              >
                Categories
              </Link>
            </div>
          </div>
          
          {/* Right side - User info */}
          <div>
            {/* Dark Mode Toggle */}
            <label className="flex items-center">
              <input type="checkbox" className="hidden" />
              <span className="relative">
                <span className="block w-10 h-6 bg-gray-300 rounded-full"></span>
                <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow transition-transform"></span>
              </span>
            </label>
          </div>
          <div className="font-semibold flex items-center gap-4">
            <span className="text-gray-700">ShoSage</span>
            <button 
              onClick={handleLogout}
              className="font-semibold px-4 py-2 text-red-600 hover:bg-red-50 rounded transition-colors"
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
