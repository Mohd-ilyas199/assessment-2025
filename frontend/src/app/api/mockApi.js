export const api = {
  getEvents: async (filters = {}) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      data: [
        {
          id: 1,
          title: "Tech Conference 2024",
          description: "Annual technology conference featuring latest trends in AI, Web3, and Cloud Computing. Join industry experts and network with peers.",
          date: "2024-12-15T10:00:00Z",
          location: "Mumbai Convention Center",
          category: "Technology",
          availableTickets: 150,
          price: 2500,
          vendor: { vendorName: "TechEvents Inc", id: 1 }
        },
        {
          id: 2,
          title: "Music Festival 2024",
          description: "Three-day music festival featuring top artists from around the world. Food, drinks, and entertainment included.",
          date: "2024-12-20T18:00:00Z",
          location: "Delhi Music Gardens",
          category: "Music",
          availableTickets: 500,
          price: 3500,
          vendor: { vendorName: "MusicWorld Events", id: 2 }
        },
        {
          id: 3,
          title: "Startup Pitch Competition",
          description: "Witness the next generation of startups pitch their innovative ideas to top investors and VCs.",
          date: "2024-12-18T14:00:00Z",
          location: "Bangalore Innovation Hub",
          category: "Business",
          availableTickets: 200,
          price: 1500,
          vendor: { vendorName: "Startup Connect", id: 3 }
        }
      ]
    };
  },

  getEvent: async (id) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const events = await api.getEvents();
    return { data: events.data.find(e => e.id === parseInt(id)) };
  },

  login: async (email, password) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    if (email === "admin@test.com" && password === "admin123") {
      return { data: { token: "fake-jwt-token", user: { id: 1, name: "Admin User", email, role: "admin" } } };
    }
    if (email === "user@test.com" && password === "user123") {
      return { data: { token: "fake-jwt-token", user: { id: 2, name: "Regular User", email, role: "user" } } };
    }
    throw new Error("Invalid credentials");
  },

  register: async (name, email, password) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return { data: { token: "fake-jwt-token", user: { id: 3, name, email, role: "user" } } };
  },

  createBooking: async (eventId, ticketCount = 1) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return {
      data: {
        id: Date.now(),
        eventId,
        ticketCount,
        bookingDate: new Date().toISOString(),
        totalAmount: ticketCount * 2500
      }
    };
  },

  getUserBookings: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return {
      data: [
        {
          id: 1,
          ticketCount: 2,
          bookingDate: "2024-07-25T10:00:00Z",
          totalAmount: 5000,
          event: {
            id: 1,
            title: "Tech Conference 2024",
            date: "2024-12-15T10:00:00Z",
            location: "Mumbai Convention Center"
          }
        }
      ]
    };
  }
};