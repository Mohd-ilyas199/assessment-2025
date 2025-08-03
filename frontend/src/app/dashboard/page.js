'use client'
import { useAuth } from '../providers/AuthProvider'
import Header from '../components/Header'
import DashboardPage from '../components/DashboardPage'
import ProtectedRoute from '../components/ProtectedRoute'
import { useEffect } from 'react'

export default function Dashboard() {
  const { user, userBookings, loadUserBookings } = useAuth()

  useEffect(() => {
    if (user) {
      loadUserBookings()
    }
  }, [user])

  return (
    <ProtectedRoute allowedRoles={['USER']}>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-1">
          <DashboardPage 
            user={user}
            userBookings={userBookings}
            loadUserBookings={loadUserBookings}
          />
        </main>
      </div>
    </ProtectedRoute>
  )
}