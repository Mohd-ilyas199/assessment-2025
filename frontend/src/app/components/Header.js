'use client'
import React from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '../providers/AuthProvider'

const Header = () => {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-gray-900">
              EventBooking
            </Link>
          </div>

          <nav className="flex items-center space-x-4">
            {user && (
              <>
                {user.role === 'USER' && (
                  <>
                    <Link 
                      href="/" 
                      className={`px-3 py-2 rounded-md text-sm font-medium ${
                        pathname === '/' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      Events
                    </Link>
                    <Link 
                      href="/dashboard" 
                      className={`px-3 py-2 rounded-md text-sm font-medium ${
                        pathname === '/dashboard' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      My Bookings
                    </Link>
                  </>
                )}

                {user.role === 'VENDOR' && (
                  <>
                    <Link 
                      href="/vendor-dashboard" 
                      className={`px-3 py-2 rounded-md text-sm font-medium ${
                        pathname === '/vendor-dashboard' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      Dashboard
                    </Link>
                    <Link 
                      href="/add-event" 
                      className={`px-3 py-2 rounded-md text-sm font-medium ${
                        pathname === '/add-event' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'text-gray-700 hover:text-gray-900'
                      }`}
                    >
                      Add Event
                    </Link>
                  </>
                )}

                {user.role === 'ADMIN' && (
                  <Link 
                    href="/admin-dashboard" 
                    className={`px-3 py-2 rounded-md text-sm font-medium ${
                      pathname === '/admin-dashboard' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                  >
                    Admin Dashboard
                  </Link>
                )}

                <span className="text-gray-700">
                  Welcome, {user.name || 'User'}
                </span>

                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Header