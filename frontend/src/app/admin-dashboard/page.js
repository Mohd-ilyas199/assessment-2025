'use client'
import { useAuth } from '../providers/AuthProvider'
import Header from '../components/Header'
import Footer from '../components/Footer'
import AdminDashboard from '../components/AdminDashbaord'
import ProtectedRoute from '../components/ProtectedRoute'
import { useEffect } from 'react'

export default function AdminDashboardPage() {
  const { events, loadEvents } = useAuth()

  useEffect(() => {
    loadEvents()
  }, [])

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-1">
          <AdminDashboard 
            events={events}
            loadEvents={loadEvents}
          />
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  )
}
