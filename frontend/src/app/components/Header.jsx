'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '../providers/AuthProvider'

const Header = () => {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const handleLogoutClick = () => {
    setShowLogoutModal(true)
  }

  const handleConfirmLogout = () => {
    logout()
    setShowLogoutModal(false)
    router.push('/login')
  }

  const handleCancelLogout = () => {
    setShowLogoutModal(false)
  }

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold text-gray-900">
                MI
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
                    onClick={handleLogoutClick}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                  >
                    Logout
                  </button>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
              <svg 
                className="w-6 h-6 text-red-600" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" 
                />
              </svg>
            </div>
            
            <h3 className="text-lg font-medium text-gray-900 text-center mb-2">
              Confirm Logout
            </h3>
            
            <p className="text-sm text-gray-500 text-center mb-6">
              Are you sure you want to logout? You will need to sign in again to access your account.
            </p>
            
            <div className="flex space-x-3">
              <button
                onClick={handleCancelLogout}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-md transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Header