import { useEffect } from 'react';
import { Calendar, MapPin, Users, MessageCircle, AlertTriangle } from 'lucide-react';

const DashboardPage = ({ user, userBookings, loadUserBookings, setCurrentPage }) => {
  // useEffect(() => {
  //   if (user) {
  //     loadUserBookings();
  //   }
  // }, [user, loadUserBookings]);

  console.log(userBookings,"userBookings");

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-xl text-gray-600">Please login to view your bookings.</p>
          <button
            onClick={() => setCurrentPage('login')}
            className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user.name}!</p>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold">My Bookings</h2>
        </div>
        
        <div className="p-6">
          {userBookings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">You haven't booked any events yet.</p>
              <button
                onClick={() => setCurrentPage('home')}
                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Browse Events
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {userBookings.map(booking => (
                <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                  {/* Cancelled Status Notice section*/}
                  {booking.status === 'cancelled' && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center">
                        <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
                        <div>
                          <p className="text-red-800 font-semibold">Your booking has been cancelled</p>
                          <p className="text-red-600 text-sm">Refund will be initiated within 2-3 working days</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-semibold text-lg ${booking.status === 'cancelled' ? 'text-gray-500 line-through' : ''}`}>
                          {booking.event.title}
                        </h3>
                        {booking.status === 'cancelled' && (
                          <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                            CANCELLED
                          </span>
                        )}
                      </div>
                      <div className="mt-2 space-y-1 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          {new Date(booking.event.date).toLocaleDateString('en-IN', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          {booking.event.location}
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2" />
                          {booking.ticketQuantity} ticket{booking.ticketQuantity > 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-semibold ${booking.status === 'cancelled' ? 'text-red-600' : 'text-green-600'}`}>
                        ₹{booking.totalAmount}
                        {booking.status === 'cancelled' && (
                          <span className="block text-xs text-red-500 font-normal">Refunding</span>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        Booked on {new Date(booking.bookingDate).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Booking Statistics section */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Bookings</p>
              <p className="text-2xl font-semibold text-gray-900">{userBookings.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Tickets</p>
              <p className="text-2xl font-semibold text-gray-900">
                {userBookings.reduce((sum, booking) => sum + booking.ticketQuantity, 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <div className="h-6 w-6 text-purple-600 font-bold flex items-center justify-center">₹</div>
            </div>
           <div className="ml-4">
  <p className="text-sm font-medium text-gray-600">Total Spent</p>
  <p className="text-2xl font-semibold text-gray-900">
    ₹{userBookings
      .reduce((sum, booking) => sum + parseFloat(booking.totalAmount || 0), 0)
      .toLocaleString('en-IN', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
      })}
  </p>
</div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => {
            console.log('Opening customer support chat...');
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
          title="Customer Support"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
};

export default DashboardPage;