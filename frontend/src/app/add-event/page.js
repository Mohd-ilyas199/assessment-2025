'use client'
import { useAuth } from '../providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Header from '../components/Header'
import AddEventForm from '../components/AddEventForm'
import ProtectedRoute from '../components/ProtectedRoute'
import { api } from '../lib/api'

export default function AddEvent() {
  const { user, loadEvents } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleCreateEvent = async (eventData) => {
    if (!user || user.role !== 'VENDOR') {
      return { success: false, error: 'Unauthorized' }
    }

    setLoading(true)
    try {
      const response = await api.createEvent(eventData)
      await loadEvents()
      router.push('/vendor-dashboard')
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.message || 'Failed to create event' 
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute allowedRoles={['VENDOR']}>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-1">
          <AddEventForm 
            onSubmit={handleCreateEvent}
            loading={loading}
          />
        </main>
      </div>
    </ProtectedRoute>
  )
}