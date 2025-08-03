'use client'
import { useAuth } from '../providers/AuthProvider'
import Header from '../components/Header'
import VendorDashboard from '../components/VendorDashbaord'
import ProtectedRoute from '../components/ProtectedRoute'
import { useEffect } from 'react'
import Footer from '../components/Footer'

export default function VendorDashboardPage() {
  const { events, loadEvents, user } = useAuth()

  useEffect(() => {
    if (user) {
      loadEvents()
    }
  }, [user])

  return (
    <ProtectedRoute allowedRoles={['VENDOR']}>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-1">
          <VendorDashboard 
            user={user}
            events={events}
            loadEvents={loadEvents}
          />
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  )
}