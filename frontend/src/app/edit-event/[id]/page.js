'use client'
import { useAuth } from '../../providers/AuthProvider'
import { useRouter, useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Header from '../../components/Header'
import EditEventForm from '../../components/EditEventForm'
import ProtectedRoute from '../../components/ProtectedRoute'
import { api } from '../../lib/api'

export default function EditEvent() {
  const { user, loadEvents } = useAuth()
  const router = useRouter()
  const params = useParams()
  const eventId = params.id
  
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(false)
  const [eventLoading, setEventLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchEvent = async () => {
      if (!eventId || !user) return
      
      setEventLoading(true)
      try {
        console.log('Fetching event with ID:', eventId)
        const response = await api.getEvent(eventId)
        const eventData = response.data
        
        console.log('Event data received:', eventData)
        
      
        setEvent(eventData)
        
      } catch (error) {
        console.error('Failed to fetch event:', error)
        setError('Event not found')
      } finally {
        setEventLoading(false)
      }
    }

    fetchEvent()
  }, [eventId, user])

  const handleUpdateEvent = async (eventId, eventData) => {
    if (!user || user.role !== 'VENDOR') {
      return { success: false, error: 'Only vendors can update events' }
    }

    setLoading(true)
    try {
      console.log('Updating event with ID:', eventId, 'and data:', eventData)
      const response = await api.updateEvent(eventId, eventData)
      console.log('Update response:', response)
      
      await loadEvents()
      
      router.push('/vendor-dashboard')
      
      return { success: true }
    } catch (error) {
      console.error('Update error:', error)
      return { 
        success: false, 
        error: error.message || 'Failed to update event' 
      }
    } finally {
      setLoading(false)
    }
  }

  if (eventLoading) {
    return (
      <ProtectedRoute allowedRoles={['VENDOR']}>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading event...</p>
            </div>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={['VENDOR']}>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header />
          <main className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="bg-red-50 border border-red-200 rounded-md p-6 max-w-md">
                <h2 className="text-lg font-medium text-red-800 mb-2">Error</h2>
                <p className="text-red-600 mb-4">{error}</p>
                <button
                  onClick={() => router.push('/vendor-dashboard')}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          </main>
        </div>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute allowedRoles={['VENDOR']}>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <main className="flex-1">
          <EditEventForm 
            event={event}
            onSubmit={handleUpdateEvent}
            loading={loading}
          />
        </main>
      </div>
    </ProtectedRoute>
  )
}