'use client'
import { useAuth } from '../providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import LoginPage from '../components/LoginPage'


export default function Login() {
  const { user, loading, login } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'VENDOR') {
        router.push('/vendor-dashboard')
      } else if (user.role === 'ADMIN') {
        router.push('/admin-dashboard')
      } else {
        router.push('/')
      }
    }
  }, [user, loading, router])

  const handleLogin = async (email, password) => {
    const result = await login(email, password)
    if (result.success) {
    }
    return result
  }

  if (loading) {
    return <div>Loading...</div>
  }

  if (user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1">
        <LoginPage 
          handleLogin={handleLogin}
          loading={loading}
        />
      </main>
    </div>
  )
}
