import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../lib/api';
import { ConfirmationModal, SuccessModal, ErrorModal } from '../components/common/Modals';

const VendorDashboard = ({ user }) => {
  const router = useRouter();
  const [vendorEvents, setVendorEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({});
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalTicketsSold: 0,
    totalRevenue: 0,
    upcomingEvents: 0
  });

  const [modals, setModals] = useState({
    delete: { isOpen: false, eventId: null, eventTitle: '' },
    cancel: { isOpen: false, eventId: null, eventTitle: '' },
    success: { isOpen: false, title: '', message: '' },
    error: { isOpen: false, title: '', message: '' },
    bookings: { isOpen: false, event: null, bookings: [] }
  });

  useEffect(() => {
    loadVendorEvents();
  }, []);

  console.log(vendorEvents, "vendorEvents");

  const calculateSoldTickets = (event) => {
    if (!event.bookings || !Array.isArray(event.bookings)) {
      return 0;
    }
    
    return event.bookings.reduce((total, booking) => {
      if (booking.status === 'confirmed') {
        return total + (booking.ticketQuantity || 0);
      }
      return total;
    }, 0);
  };

  const calculateRemainingTickets = (event) => {
    const soldTickets = calculateSoldTickets(event);
    const totalTickets = event.totalTickets || event.availableTickets || 0;
    return Math.max(0, totalTickets - soldTickets);
  };

  const getTotalTickets = (event) => {
    return event.totalTickets || event.availableTickets || 0;
  };

  const loadVendorEvents = async () => {
    setLoading(true);
    try {
      const response = await api.getVendorEvents();
      const events = response.data || [];
      setVendorEvents(events);
      
      const now = new Date();
      const activeEvents = events.filter(event => 
        event.status !== "cancelled" && !event.isCancelled
      );
      const upcoming = activeEvents.filter(event => new Date(event.date) > now);
      
      const totalTicketsSold = activeEvents.reduce((sum, event) => {
        return sum + calculateSoldTickets(event);
      }, 0);
      
      const totalRevenue = activeEvents.reduce((sum, event) => {
        const soldTickets = calculateSoldTickets(event);
        const ticketPrice = parseFloat(event.ticketPrice) || 0;
        return sum + (soldTickets * ticketPrice);
      }, 0);

      setStats({
        totalEvents: activeEvents.length,
        totalTicketsSold,
        totalRevenue,
        upcomingEvents: upcoming.length
      });
    } catch (error) {
      console.error('Failed to load vendor events:', error);
    }
    setLoading(false);
  };

  const handleEditEvent = (event) => {
    router.push(`/edit-event/${event.id}`);
  };

  const handleViewBookings = (event) => {
    setModals(prev => ({
      ...prev,
      bookings: { 
        isOpen: true, 
        event: event,
        bookings: event.bookings || []
      }
    }));
  };

  const handleDeleteEvent = async (eventId) => {
    setActionLoading(prev => ({ ...prev, [`delete-${eventId}`]: true }));
    
    try {
      const eventToDelete = vendorEvents.find(e => e.id === eventId);
      setVendorEvents(prev => prev.filter(event => event.id !== eventId));
      
      if (eventToDelete && eventToDelete.status !== 'cancelled' && !eventToDelete.isCancelled) {
        const soldTickets = calculateSoldTickets(eventToDelete);
        const revenue = soldTickets * (parseFloat(eventToDelete.ticketPrice) || 0);
        const isUpcoming = new Date(eventToDelete.date) > new Date();
        
        setStats(prev => ({
          totalEvents: prev.totalEvents - 1,
          totalTicketsSold: prev.totalTicketsSold - soldTickets,
          totalRevenue: prev.totalRevenue - revenue,
          upcomingEvents: isUpcoming ? prev.upcomingEvents - 1 : prev.upcomingEvents
        }));
      }

      await api.deleteEvent(eventId);
      
      setModals(prev => ({
        ...prev,
        delete: { isOpen: false, eventId: null, eventTitle: '' },
        success: { isOpen: true, title: 'Success', message: 'Event deleted successfully!' }
      }));

      setTimeout(() => {
        loadVendorEvents();
      }, 1000);

    } catch (error) {
      console.error('Failed to delete event:', error);
      
      loadVendorEvents();
      
      setModals(prev => ({
        ...prev,
        delete: { isOpen: false, eventId: null, eventTitle: '' },
        error: { isOpen: true, title: 'Error', message: error.message || 'Failed to delete event. Please try again.' }
      }));
    } finally {
      setActionLoading(prev => ({ ...prev, [`delete-${eventId}`]: false }));
    }
  };

  const handleCancelEvent = async (eventId) => {
    setActionLoading(prev => ({ ...prev, [`cancel-${eventId}`]: true }));
    
    try {
      await api.cancelEvent(eventId);
      
      setVendorEvents(prev => prev.map(event => 
        event.id === eventId 
          ? { ...event, status: 'cancelled', isCancelled: true }
          : event
      ));

      const cancelledEvent = vendorEvents.find(e => e.id === eventId);
      if (cancelledEvent) {
        const soldTickets = calculateSoldTickets(cancelledEvent);
        const revenue = soldTickets * (parseFloat(cancelledEvent.ticketPrice) || 0);
        const isUpcoming = new Date(cancelledEvent.date) > new Date();
        
        setStats(prev => ({
          totalEvents: prev.totalEvents - 1, 
          totalTicketsSold: prev.totalTicketsSold - soldTickets,
          totalRevenue: prev.totalRevenue - revenue,
          upcomingEvents: isUpcoming ? prev.upcomingEvents - 1 : prev.upcomingEvents
        }));
      }
      
      setModals(prev => ({
        ...prev,
        cancel: { isOpen: false, eventId: null, eventTitle: '' },
        success: { isOpen: true, title: 'Success', message: 'Event cancelled successfully! Attendees will be notified.' }
      }));
      
      setTimeout(() => {
        loadVendorEvents();
      }, 500);
      
    } catch (error) {
      console.error('Failed to cancel event:', error);
      setModals(prev => ({
        ...prev,
        cancel: { isOpen: false, eventId: null, eventTitle: '' },
        error: { isOpen: true, title: 'Error', message: error.message || 'Failed to cancel event. Please try again.' }
      }));
    } finally {
      setActionLoading(prev => ({ ...prev, [`cancel-${eventId}`]: false }));
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ind'
    }).format(amount);
  };

  const getEventStatus = (event) => {
    const eventDate = new Date(event.date);
    const now = new Date();
    
    if (event.status === 'cancelled' || event.isCancelled) {
      return { text: 'Event Cancelled', color: 'bg-red-100 text-red-800' };
    } else if (eventDate > now) {
      return { text: 'Upcoming', color: 'bg-green-100 text-green-800' };
    } else {
      return { text: 'Past', color: 'bg-gray-100 text-gray-800' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Vendor Dashboard</h1>
          <p className="mt-2 text-gray-600">Welcome back, {user.name}! Manage your events and track performance.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{stats.totalEvents}</p>
                <p className="text-sm text-gray-600">Active Events</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{stats.totalTicketsSold}</p>
                <p className="text-sm text-gray-600">Tickets Sold</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
                <p className="text-sm text-gray-600">Total Revenue</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900">{stats.upcomingEvents}</p>
                <p className="text-sm text-gray-600">Upcoming Events</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <button 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors font-medium flex items-center"
            onClick={() => router.push('/add-event')}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Event
          </button>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Your Events</h2>
          </div>
          
          {vendorEvents.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No events yet</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating your first event.</p>
              <div className="mt-6">
                <button
                  onClick={() => router.push('/add-event')}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Event
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Event
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tickets
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {vendorEvents.map((event) => {
                    const eventStatus = getEventStatus(event);
                    const soldTickets = calculateSoldTickets(event);
                    const remainingTickets = calculateRemainingTickets(event);
                    const totalTickets = getTotalTickets(event);
                    const isUpcoming = new Date(event.date) > new Date();
                    const isCancelled = event.status === 'cancelled' || event.isCancelled;
                    
                    return (
                      <tr key={event.id} className={`hover:bg-gray-50 ${isCancelled ? 'opacity-60' : ''}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {event.imageUrl ? (
                              <img className="h-10 w-10 rounded-lg object-cover mr-4" src={event.imageUrl} alt={event.title} />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-gray-300 flex items-center justify-center mr-4">
                                <svg className="h-6 w-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                            <div>
                              <div className={`text-sm font-medium ${isCancelled ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                                {event.title}
                              </div>
                              <div className="text-sm text-gray-500">{event.location}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(event.date)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            {event.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(parseFloat(event.ticketPrice) || 0)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div>
                            <span className="font-medium text-green-600">{soldTickets}</span> sold
                          </div>
                          <div className="text-xs text-gray-500">
                            {remainingTickets} of {totalTickets} remaining
                          </div>
                          {soldTickets > 0 && (
                            <div className="text-xs text-blue-600">
                              Revenue: {formatCurrency((soldTickets * (parseFloat(event.ticketPrice) || 0)))}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${eventStatus.color}`}>
                            {eventStatus.text}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            {/* View Bookings Button */}
                            {soldTickets > 0 && (
                              <button
                                onClick={() => handleViewBookings(event)}
                                className="text-indigo-600 hover:text-indigo-900"
                                title={`View ${soldTickets} booking${soldTickets !== 1 ? 's' : ''}`}
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </button>
                            )}

                            <button
                              onClick={() => handleEditEvent(event)}
                              className="text-blue-600 hover:text-blue-900 disabled:opacity-50 disabled:cursor-not-allowed"
                              disabled={isCancelled}
                              title={isCancelled ? "Cannot edit cancelled event" : "Edit event"}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>

                            {isUpcoming && !isCancelled && (
                              <button
                                onClick={() => setModals(prev => ({
                                  ...prev,
                                  cancel: { isOpen: true, eventId: event.id, eventTitle: event.title }
                                }))}
                                className="text-yellow-600 hover:text-yellow-900"
                                title="Cancel event"
                              >
                                {actionLoading[`cancel-${event.id}`] ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                                ) : (
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                )}
                              </button>
                            )}

                            <button
                              onClick={() => setModals(prev => ({
                                ...prev,
                                delete: { isOpen: true, eventId: event.id, eventTitle: event.title }
                              }))}
                              className="text-red-600 hover:text-red-900"
                              title="Delete event"
                            >
                              {actionLoading[`delete-${event.id}`] ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                              ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={modals.delete.isOpen}
        onClose={() => setModals(prev => ({ ...prev, delete: { isOpen: false, eventId: null, eventTitle: '' } }))}
        onConfirm={() => handleDeleteEvent(modals.delete.eventId)}
        title="Delete Event"
        message={`Are you sure you want to delete "${modals.delete.eventTitle}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={actionLoading[`delete-${modals.delete.eventId}`]}
      />

      <ConfirmationModal
        isOpen={modals.cancel.isOpen}
        onClose={() => setModals(prev => ({ ...prev, cancel: { isOpen: false, eventId: null, eventTitle: '' } }))}
        onConfirm={() => handleCancelEvent(modals.cancel.eventId)}
        title="Cancel Event"
        message={`Are you sure you want to cancel "${modals.cancel.eventTitle}"? This will notify all attendees and the event will be hidden from users.`}
        confirmText="Cancel Event"
        confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
        loading={actionLoading[`cancel-${modals.cancel.eventId}`]}
      />

      <SuccessModal
        isOpen={modals.success.isOpen}
        onClose={() => setModals(prev => ({ ...prev, success: { isOpen: false, title: '', message: '' } }))}
        title={modals.success.title}
        message={modals.success.message}
      />

      <ErrorModal
        isOpen={modals.error.isOpen}
        onClose={() => setModals(prev => ({ ...prev, error: { isOpen: false, title: '', message: '' } }))}
        title={modals.error.title}
        message={modals.error.message}
      />

      {modals.bookings.isOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Bookings for "{modals.bookings.event?.title}"
                </h3>
                <button
                  onClick={() => setModals(prev => ({ ...prev, bookings: { isOpen: false, event: null, bookings: [] } }))}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {modals.bookings.bookings.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No bookings found for this event.</p>
              ) : (
                <div className="max-h-96 overflow-y-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Tickets</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {modals.bookings.bookings.map((booking, index) => (
                        <tr key={index}>
                          <td className="px-4 py-2 text-sm text-gray-900">
                            {booking.customerName || booking.user?.name || 'N/A'}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-900">
                            {booking.ticketQuantity || 0}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-900">
                            {formatCurrency(booking.totalAmount || 0)}
                          </td>
                          <td className="px-4 py-2">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              booking.status === 'confirmed' 
                                ? 'bg-green-100 text-green-800' 
                                : booking.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-500">
                            {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorDashboard;