import React from 'react';
import Link from 'next/link';
import { Search, MapPin, Calendar, Users, Star } from 'lucide-react';

const EventCard = ({ event }) => (
  <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
    <div className="h-48">
      <img 
        src="https://images.pexels.com/photos/196652/pexels-photo-196652.jpeg" 
        alt={event.title} 
        className="w-full h-full object-cover" 
      />
    </div>
    <div className="p-6">
      <div className="flex items-center justify-between mb-2">
        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
          {event.category}
        </span>
        <div className="flex items-center">
          <Star className="h-4 w-4 text-yellow-400 fill-current" />
          <span className="ml-1 text-sm text-gray-600">{event.rating || '4.5'}</span>
        </div>
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.title}</h3>
      <p className="text-gray-600 mb-4 line-clamp-2">{event.description}</p>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-500">
          <Calendar className="h-4 w-4 mr-2" />
          {new Date(event.date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <MapPin className="h-4 w-4 mr-2" />
          {event.location}
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <Users className="h-4 w-4 mr-2" />
          by {event.vendor?.vendorName || 'Unknown Vendor'}
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <Users className="h-4 w-4 mr-2" />
          {event.availableTickets} tickets available
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-2xl font-bold text-gray-900">
          ₹{event.ticketPrice || event.price}
        </div>
        <Link 
          href={`/events/${event.id}`}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          View Details
        </Link>
      </div>
    </div>
  </div>
);

export default EventCard;