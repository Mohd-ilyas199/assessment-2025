'use client'
import { useAuth } from './providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Header from './components/Header'
import HomePage from './components/HomePage'
import Footer from './components/Footer'
import LoginPage from './components/LoginPage'
import { useState } from 'react'

export default function Home() {
  const { user, loading, events, loadEvents, login } = useAuth()
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'VENDOR') {
        router.push('/vendor-dashboard')
      } else if (user.role === 'ADMIN') {
        router.push('/admin-dashboard')
      }
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user && user.role === 'USER') {
      loadEvents()
    }
  }, [user])

  const handleLogin = async (email, password) => {
    setLoginLoading(true)
    const result = await login(email, password)
    setLoginLoading(false)
    return result
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <main className="flex-1">
          <LoginPage 
            handleLogin={handleLogin}
            loading={loginLoading}
          />
        </main>
      </div>
    )
  }

  if (user.role === 'USER') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-1">
          <HomePage 
            events={events}
            loading={loading}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
          />
        </main>
          <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  )
}