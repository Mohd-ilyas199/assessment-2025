import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Users, Star, ChevronDown } from 'lucide-react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import Link from 'next/link';

const EventCard = ({ event }) => (
  <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
    <div className="h-48">
        <img src="https://images.pexels.com/photos/196652/pexels-photo-196652.jpeg" alt="" className="w-full h-full object-cover" />
    </div>
    <div className="p-6">
      <div className="flex items-center justify-between mb-2">
        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
          {event.category}
        </span>
        <div className="flex items-center">
          <Star className="h-4 w-4 text-yellow-400 fill-current" />
          <span className="ml-1 text-sm text-gray-600">{event.rating}</span>
        </div>
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.title}</h3>
      <p className="text-gray-600 mb-4 line-clamp-2">{event.description}</p>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-500">
          <Calendar className="h-4 w-4 mr-2" />
          {event.date}
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <MapPin className="h-4 w-4 mr-2" />
          {event.location}
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <Users className="h-4 w-4 mr-2" />
          by {event.vendor?.vendorName || 'Unknown Vendor'}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-2xl font-bold text-gray-900">
          ₹{event.ticketPrice}
        </div>
        <Link 
          href={`/event/${event.id}`}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          View Details
        </Link>
      </div>
    </div>
  </div>
);

const HomePage = ({ 
  events = [], 
  loading = false, 
  searchTerm = '', 
  setSearchTerm = () => {}, 
  selectedCategory = '', 
  setSelectedCategory = () => {},
  selectedLocation = '',
  setSelectedLocation = () => {},
  setSelectedEvent = () => {},
  setCurrentPage = () => {} 
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [localSelectedLocation, setLocalSelectedLocation] = useState(selectedLocation);
  
  const activeEvents = events.filter(event => event.status !== 'cancelled' && event.status !== "pending");
  console.log(activeEvents, "activeEvents");
  
  const currentSelectedLocation = selectedLocation || localSelectedLocation;
  
  const filteredEvents = activeEvents.filter(event => {
    // Search term filter - check title, description, category, location
    const matchesSearch = !searchTerm || 
      event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.vendor?.vendorName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Category filter
    const matchesCategory = !selectedCategory || event.category === selectedCategory;
    
    const matchesLocation = !currentSelectedLocation || 
      (event.location && event.location.trim() === currentSelectedLocation.trim());
    
    console.log('Filter Debug:', {
      eventLocation: event.location,
      selectedLocation: currentSelectedLocation,
      matchesLocation,
      eventTitle: event.title
    });
    
    return matchesSearch && matchesCategory && matchesLocation;
  });

  const categories = [...new Set(activeEvents.map(event => event.category).filter(Boolean))];
  const locations = [...new Set(activeEvents.map(event => event.location).filter(Boolean))];
  
  console.log('Available locations:', locations);
  console.log('Selected location:', currentSelectedLocation);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const concerts = [
    {
      id: 1,
      title: "Electric Dreams Festival",
      artist: "Synthwave Collective",
      image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1600&h=800&fit=crop&crop=center",
      venue: "Neon Arena",
      date: "July 15, 2026"
    },
    {
      id: 2,
      title: "Acoustic Sunset Sessions",
      artist: "Mountain Echo",
      image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1600&h=800&fit=crop&crop=center",
      venue: "Riverside Amphitheater",
      date: "August 22, 2026"
    },
    {
      id: 3,
      title: "Rock Revival Tour",
      artist: "Thunder & Lightning",
      image: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=1600&h=800&fit=crop&crop=center",
      venue: "Metropolitan Arena",
      date: "September 8, 2026"
    }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % concerts.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isPlaying, concerts.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % concerts.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + concerts.length) % concerts.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSearch = () => {
   
    console.log('Search triggered with:', { searchTerm, selectedCategory, selectedLocation });
  };

  const handleLocationChange = (value) => {
    console.log('Location changed to:', value);
    setLocalSelectedLocation(value);
    if (setSelectedLocation) {
      setSelectedLocation(value);
    }
  };
  
  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setLocalSelectedLocation('');
    if (setSelectedLocation) {
      setSelectedLocation('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 text-white py-3 overflow-hidden">
        <div className="marquee-container">
          <div className="flex items-center space-x-8 marquee-content">
            <span className="flex items-center whitespace-nowrap font-medium text-sm md:text-base">
              🎪 EXCITING NEWS! Booking will start soon for these amazing upcoming events - Stay tuned for more updates!
            </span>
            <span className="flex items-center whitespace-nowrap font-medium text-sm md:text-base">
              🎫 Get ready to secure your spots for the most anticipated events of the year!
            </span>
            <span className="flex items-center whitespace-nowrap font-medium text-sm md:text-base">
              ⭐ Follow us for early bird notifications and exclusive deals!
            </span>
            <span className="flex items-center whitespace-nowrap font-medium text-sm md:text-base">
              🎪 EXCITING NEWS! Booking will start soon for these amazing upcoming events - Stay tuned for more updates!
            </span>
            <span className="flex items-center whitespace-nowrap font-medium text-sm md:text-base">
              🎫 Get ready to secure your spots for the most anticipated events of the year!
            </span>
          </div>
        </div>
      </div>

      <div className="relative w-full bg-black overflow-hidden">
        <div className="relative h-64 md:h-96 lg:h-[500px] overflow-hidden">
          <div 
            className="flex transition-transform duration-700 ease-in-out h-full"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {concerts.map((concert, index) => (
              <div key={concert.id} className="min-w-full h-full relative">
                <img
                  src={concert.image}
                  alt={concert.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                
                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 lg:p-12 text-white">
                  <div className="max-w-7xl mx-auto">
                    <div className="space-y-2 md:space-y-3">
                      <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight">
                        {concert.title}
                      </h2>
                      <p className="text-lg md:text-xl lg:text-2xl text-blue-200 font-medium">
                        {concert.artist}
                      </p>
                      <div className="flex flex-col md:flex-row md:gap-8 gap-2 text-sm md:text-base lg:text-lg text-gray-300">
                        <span className="flex items-center gap-2">
                          📍 {concert.venue}
                        </span>
                        <span className="flex items-center gap-2">
                          📅 {concert.date}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="absolute inset-0 flex items-center justify-between px-4 md:px-6 lg:px-8 pointer-events-none">
            <button
              onClick={prevSlide}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 md:p-4 transition-all duration-200 hover:scale-110 group pointer-events-auto"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-white group-hover:text-blue-200" />
            </button>
            
            <button
              onClick={nextSlide}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 md:p-4 transition-all duration-200 hover:scale-110 group pointer-events-auto"
              aria-label="Next slide"
            >
              <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-white group-hover:text-blue-200" />
            </button>
          </div>

          <button
            onClick={togglePlayPause}
            className="absolute top-4 right-4 md:top-6 md:right-6 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 transition-all duration-200 hover:scale-110 group"
            aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 md:w-5 md:h-5 text-white group-hover:text-blue-200" />
            ) : (
              <Play className="w-4 h-4 md:w-5 md:h-5 text-white group-hover:text-blue-200" />
            )}
          </button>

          <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
            {concerts.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? 'bg-blue-400 scale-125 shadow-lg shadow-blue-400/50'
                    : 'bg-white/50 hover:bg-white/70'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div 
              className="h-full bg-gradient-to-r from-blue-400 to-purple-400 transition-all duration-300"
              style={{ width: `${((currentSlide + 1) / concerts.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800">
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-16">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
                Discover Amazing Events
              </h1>
              <p className="text-lg md:text-xl lg:text-2xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
                Book unforgettable experiences from trusted vendors worldwide
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Search Events
                    </label>
                    <div className="relative">
                      <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 transition-colors duration-200 ${
                        isSearchFocused ? 'text-blue-600' : 'text-gray-400'
                      }`} />
                      <input
                        type="text"
                        placeholder="Search events..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setIsSearchFocused(false)}
                        className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-900 placeholder-gray-500"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <div className="relative">
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-900 appearance-none bg-white"
                      >
                        <option value="">All Categories</option>
                        {categories.map(category => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location
                    </label>
                    <div className="relative">
                      <select
                        value={currentSelectedLocation}
                        onChange={(e) => handleLocationChange(e.target.value)}
                        className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 text-gray-900 appearance-none bg-white"
                      >
                        <option value="">All Locations</option>
                        {locations.map(location => (
                          <option key={location} value={location}>{location}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  <div className="md:col-span-1">
                    <button 
                      onClick={handleSearch}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center"
                    >
                      🔍
                      <span className="ml-2 md:hidden">Search Events</span>
                    </button>
                  </div>
                </div>

                {(searchTerm || selectedCategory || currentSelectedLocation) && (
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <span>
                        Showing {filteredEvents.length} of {activeEvents.length} events
                      </span>
                      {searchTerm && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                          Search: "{searchTerm}"
                        </span>
                      )}
                      {selectedCategory && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded">
                          Category: {selectedCategory}
                        </span>
                      )}
                      {currentSelectedLocation && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                          Location: {currentSelectedLocation}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={clearFilters}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {(searchTerm || selectedCategory || currentSelectedLocation) ? 'Search Results' : 'Featured Events'}
            </h2>
            <p className="text-lg md:text-xl text-gray-600">
              {(searchTerm || selectedCategory || currentSelectedLocation) 
                ? `Found ${filteredEvents.length} events matching your criteria`
                : 'Discover amazing experiences happening near you'
              }
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredEvents.map(event => (
                <EventCard 
                  key={event.id} 
                  event={event} 
                  onViewDetails={(event) => {
                    setSelectedEvent(event);
                  }}
                />
              ))}
            </div>
          )}

          {filteredEvents.length === 0 && !loading && (
            <div className="text-center py-16">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-200 rounded-full flex items-center justify-center">
                <Search className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                {activeEvents.length === 0 ? 'No events available' : 'No events match your search'}
              </h3>
              <p className="text-gray-600 text-lg mb-4">
                {activeEvents.length === 0 
                  ? 'There are no events to display at the moment.'
                  : 'Try adjusting your search criteria to find more events.'
                }
              </p>
              {(searchTerm || selectedCategory || currentSelectedLocation) && (
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .marquee-container {
          overflow: hidden;
          position: relative;
        }
        
        .marquee-content {
          display: flex;
          animation: marquee 30s linear infinite;
        }
        
        @keyframes marquee {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        
        .marquee-container:hover .marquee-content {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};

export default HomePage;