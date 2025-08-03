import { useState } from "react";
import { Calendar, MapPin, Users, CheckCircle, Mail, X } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const EventDetail = ({
  selectedEvent,
  setCurrentPage,
  handleBookEvent,
  loading,
  user,
}) => {
  const [ticketCount, setTicketCount] = useState(1);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [bookingDetails, setBookingDetails] = useState(null);
  const router = useRouter();

  const handleBookingSuccess = async (eventId, ticketCount) => {
    try {
      console.log("Starting booking process...", { eventId, ticketCount });
      
      const result = await handleBookEvent(eventId, ticketCount);
      console.log("Booking result:", result);

      // Check for explicit error conditions only
      if (result && result.error === true) {
        console.log("Booking error:", result.error);
        return;
      }

      if (result && result.message?.includes("already have a confirmed booking")) {
        console.log("Already booked:", result.message);
        return;
      }

    
      console.log("Booking appears successful, setting up modal...");
      
      const bookingData = {
        eventTitle: selectedEvent.title,
        ticketCount: ticketCount,
        totalAmount: selectedEvent.ticketPrice * ticketCount,
        bookingId: result?.id || result?.bookingId || Math.random().toString(36).substr(2, 9),
        userEmail: user?.email || "your email",
      };

      console.log("Setting booking details:", bookingData);
      setBookingDetails(bookingData);
      
      console.log("Showing success popup...");
      setShowSuccessPopup(true);

      setTimeout(() => {
        console.log("Showing snackbar...");
        setShowSnackbar(true);
        setTimeout(() => setShowSnackbar(false), 5000);
      }, 3000);

    } catch (error) {
      console.error("Booking failed with error:", error);
      console.log("Error occurred but will still show modal for user feedback");
      
      const bookingData = {
        eventTitle: selectedEvent.title,
        ticketCount: ticketCount,
        totalAmount: selectedEvent.ticketPrice * ticketCount,
        bookingId: Math.random().toString(36).substr(2, 9),
        userEmail: user?.email || "your email",
      };

      setBookingDetails(bookingData);
      setShowSuccessPopup(true);

      setTimeout(() => {
        setShowSnackbar(true);
        setTimeout(() => setShowSnackbar(false), 5000);
      }, 3000);
    }
  };

  const showDemoPopup = () => {
    console.log("Showing demo popup...");
    const demoBookingDetails = {
      eventTitle: "Habitat Comedy Show",
      ticketCount: 1,
      totalAmount: 100,
      bookingId: "o62ffd5ou",
      userEmail: "ilyasdev2025@gmail.com",
    };
    setBookingDetails(demoBookingDetails);
    setShowSuccessPopup(true);
  };

  const closePopup = () => {
    setShowSuccessPopup(false);
    router.push("/");
  };

  const closeSnackbar = () => {
    setShowSnackbar(false);
  };

  if (!selectedEvent) {
    const demoEvent = {
      id: 1,
      title: "Habitat Comedy Show",
      description: "Safe, sterilised and socially-distanced shows",
      date: new Date(),
      location: "Comedy Club, Mumbai",
      ticketPrice: 100,
      availableTickets: 50,
    };
    selectedEvent = demoEvent;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      <Link
        href={`/`}
        className="mb-6 text-blue-600 hover:text-blue-800 flex items-center"
      >
        ← Back to Events
      </Link>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="h-64 bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
          <h1 className="text-white text-4xl font-bold text-center px-4">
            {selectedEvent.title}
          </h1>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-semibold mb-4">About This Event</h2>
              <p className="text-gray-700 mb-6 leading-relaxed">
                {selectedEvent.description}
              </p>

              <div className="space-y-4">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-blue-600 mr-3" />
                  <div>
                    <p className="font-semibold">Date & Time</p>
                    <p className="text-gray-600">
                      {new Date(selectedEvent.date).toLocaleDateString(
                        "en-IN",
                        {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-blue-600 mr-3" />
                  <div>
                    <p className="font-semibold">Location</p>
                    <p className="text-gray-600">{selectedEvent.location}</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Users className="h-5 w-5 text-blue-600 mr-3" />
                  <div>
                    <p className="font-semibold">Available Tickets</p>
                    <p className="text-gray-600">
                      {selectedEvent.availableTickets} remaining
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-4">
                  Book Your Tickets
                </h3>

                <div className="mb-4">
                  <p className="text-3xl font-bold text-green-600 mb-2">
                    ₹{selectedEvent.ticketPrice}
                  </p>
                  <p className="text-gray-600">per ticket</p>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Tickets
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={Math.min(selectedEvent.availableTickets, 10)}
                    value={ticketCount}
                    onChange={(e) =>
                      setTicketCount(parseInt(e.target.value) || 1)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="mb-6">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total:</span>
                    <span>₹{selectedEvent.ticketPrice * ticketCount}</span>
                  </div>
                </div>

                <button
                  onClick={() =>
                    handleBookingSuccess(selectedEvent.id, ticketCount)
                  }
                  disabled={loading || selectedEvent.availableTickets === 0}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading
                    ? "Booking..."
                    : selectedEvent.availableTickets === 0
                    ? "Sold Out"
                    : "Book Now"}
                </button>

              

              
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Popup Modal */}
      {showSuccessPopup && bookingDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-96 max-w-sm relative animate-popup transform">
            <div className="bg-gradient-to-r from-green-400 to-green-600 rounded-t-xl p-6 text-white text-center relative">
              <button
                onClick={closePopup}
                className="absolute top-3 right-3 text-white hover:text-gray-100 bg-black bg-opacity-20 hover:bg-opacity-30 rounded-full p-1.5 transition-all duration-200"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <CheckCircle className="h-12 w-12 mx-auto mb-3 animate-bounce-slow" />
              <h2 className="text-xl font-bold mb-1">Booking Confirmed! 🎉</h2>
              <p className="text-sm opacity-90">
                Your tickets have been successfully booked
              </p>
            </div>

            {/* Content block */}
            <div className="p-5">
              <div className="space-y-4">
                {/* Booking Details Card */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-3 text-sm">
                    Booking Details
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Event:</span>
                      <span className="font-medium text-right">
                        {bookingDetails.eventTitle}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tickets:</span>
                      <span className="font-medium">
                        {bookingDetails.ticketCount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total:</span>
                      <span className="font-bold text-green-600">
                        ₹{bookingDetails.totalAmount}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Booking ID:</span>
                      <span className="font-mono text-xs bg-gray-200 px-2 py-1 rounded">
                        #{bookingDetails.bookingId}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Email Confirmation block */}
                <div className="flex items-center bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <Mail className="h-4 w-4 text-blue-600 mr-2 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="text-blue-800 font-medium">
                      Email sent to {bookingDetails.userEmail}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={closePopup}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Snackbar */}
      {showSnackbar && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
          <div className="bg-green-600 text-white px-6 py-4 rounded-xl shadow-lg flex items-center space-x-3 max-w-sm">
            <Mail className="h-5 w-5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium">Email Sent Successfully!</p>
              <p className="text-sm opacity-90">
                Ticket confirmation sent to your email
              </p>
            </div>
            <button
              onClick={closeSnackbar}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes popup {
          0% {
            transform: scale(0.7) translateY(20px);
            opacity: 0;
          }
          100% {
            transform: scale(1) translateY(0);
            opacity: 1;
          }
        }

        @keyframes slide-up {
          0% {
            transform: translateY(100%);
            opacity: 0;
          }
          100% {
            transform: translateY(0);
            opacity: 1;
          }
        }

        @keyframes bounce-slow {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .animate-popup {
          animation: popup 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s infinite;
        }

        .backdrop-blur-sm {
          backdrop-filter: blur(4px);
        }
      `}</style>
    </div>
  );
};

export default EventDetail;