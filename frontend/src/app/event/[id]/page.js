'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '../../providers/AuthProvider'
import { useRouter } from 'next/navigation'
import Header from '../../components/Header'
import EventDetail from '../../components/EventDetail'
import { api } from '../../lib/api'

export default function EventDetailPage({ params }) {
  const { user, loadEvents, loadUserBookings } = useAuth()
  const router = useRouter()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(false)
  const [eventLoading, setEventLoading] = useState(true)

  useEffect(() => {
    const loadEvent = async () => {
      try {
        const response = await api.getEvent(params.id)
        setEvent(response.data)
      } catch (error) {
        console.error('Failed to load event:', error)
        router.push('/')
      } finally {
        setEventLoading(false)
      }
    }

    if (params.id) {
      loadEvent()
    }
  }, [params.id, router])

  const handleBookEvent = async (eventId, ticketCount) => {
    if (!user) {
      router.push('/login')
      return
    }

    setLoading(true)
    try {
      await api.createBooking(eventId, ticketCount)
      alert('Event booked successfully!')
      loadUserBookings()
      loadEvents()
    } catch (error) {
      console.error('Booking error:', error)
      alert(error.message || 'Failed to book event. Please try again.')
    }
    setLoading(false)
  }

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading event...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <EventDetail 
          selectedEvent={event}
          handleBookEvent={handleBookEvent}
          loading={loading}
          user={user}
        />
      </main>
    </div>
  )
}