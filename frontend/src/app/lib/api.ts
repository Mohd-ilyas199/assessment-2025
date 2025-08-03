const API_BASE_URL = 'http://localhost:3000';

const getToken = () => {
  if (typeof window !== 'undefined') {
    try {
      return localStorage.getItem('authToken');
    } catch (error) {
      console.error('Error accessing localStorage:', error);
      return null;
    }
  }
  return null;
};

const setToken = (token) => {
  if (typeof window !== 'undefined' && token) {
    try {
      localStorage.setItem('authToken', token);
      console.log('Token stored successfully');
    } catch (error) {
      console.error('Error storing token:', error);
    }
  }
};

const removeToken = () => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData'); 
      console.log('Token and user data removed');
    } catch (error) {
      console.error('Error removing token:', error);
    }
  }
};

const getUserData = () => {
  if (typeof window !== 'undefined') {
    try {
      const userData = localStorage.getItem('userData');
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error accessing user data:', error);
      return null;
    }
  }
  return null;
};

const setUserData = (userData) => {
  if (typeof window !== 'undefined' && userData) {
    try {
      localStorage.setItem('userData', JSON.stringify(userData));
      console.log('User data stored successfully');
    } catch (error) {
      console.error('Error storing user data:', error);
    }
  }
};

const removeUserData = () => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('userData');
      console.log('User data removed');
    } catch (error) {
      console.error('Error removing user data:', error);
    }
  }
};

const apiClient = async (endpoint, options = {}) => {
  const token = getToken();
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    console.log(`Making API call to: ${url}`);
    const response = await fetch(url, config);
    
    if (!response.ok) {
      let errorData = {};
      try {
        errorData = await response.json();
      } catch (parseError) {
        console.error('Error parsing error response:', parseError);
      }
      
      if (response.status === 401) {
        console.log('Unauthorized response received');
        throw new Error('Session expired, please log in again.');
      }
      
      const errorMessage = errorData.message || errorData.error || `HTTP error! status: ${response.status}`;
      throw new Error(errorMessage);
    }
    
    const data = await response.json();
    console.log(`API response from ${endpoint}:`, data);
    return { data };
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your connection.');
    }
    
    throw error;
  }
};

export const api = {
  login: async (email, password) => {
    try {
      const response = await apiClient('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      console.log('Login response:', response);
      
      const token = response.data.access_token || response.data.token;
      const userData = response.data.user || response.data;
      
      if (token) {
        setToken(token);
        console.log('Token set after login');
      } else {
        console.warn('No token received in login response');
      }
      
      if (userData) {
        setUserData(userData);
        console.log('User data stored after login');
      }
      
      return response;
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    }
  },

  register: async (name, email, password) => {
    try {
      const response = await apiClient('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });
      
      const token = response.data.access_token || response.data.token;
      const userData = response.data.user || response.data;
      
      if (token) {
        setToken(token);
        console.log('Token set after registration');
      }
      
      if (userData) {
        setUserData(userData);
        console.log('User data stored after registration');
      }
      
      return response;
    } catch (error) {
      throw new Error(error.message || 'Registration failed');
    }
  },

  logout: () => {
    removeToken();
    removeUserData();
  },

  verifyToken: async () => {
    try {
      const token = getToken();
      if (!token) {
        throw new Error('No token found');
      }
      
      console.log('Verifying token...');
      const response = await apiClient('/auth/verify', {
        method: 'GET',
      });
      
      console.log('Token verification successful:', response);
      return response;
    } catch (error) {
      console.error('Token verification failed:', error);
      throw error;
    }
  },

  getEvents: async (filters = {}) => {
    try {
      const queryParams = new URLSearchParams();
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          queryParams.append(key, filters[key]);
        }
      });
      
      const endpoint = `/events${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      return await apiClient(endpoint, { method: 'GET' });
    } catch (error) {
      throw new Error(error.message || 'Failed to fetch events');
    }
  },

  getEvent: async (id) => {
    try {
      return await apiClient(`/events/${id}`, { method: 'GET' });
    } catch (error) {
      throw new Error(error.message || 'Failed to fetch event details');
    }
  },

  createEvent: async (eventData) => {
    try {
      console.log('Creating event with data:', eventData);
      return await apiClient('/events', {
        method: 'POST',
        body: JSON.stringify(eventData),
      });
    } catch (error) {
      throw new Error(error.message || 'Failed to create event');
    }
  },

  updateEvent: async (eventId, eventData) => {
    try {
      console.log('Updating event with ID:', eventId, 'Data:', eventData);
      
      const backendData = {
        title: eventData.title,
        description: eventData.description,
        date: eventData.date, 
        location: eventData.location,
        ticketPrice: parseFloat(eventData.ticketPrice),
        availableTickets: parseInt(eventData.availableTickets), 
        category: eventData.category,
        imageUrl: eventData.imageUrl
      };
      
      return await apiClient(`/events/${eventId}`, {
        method: 'PATCH',
        body: JSON.stringify(backendData),
      });
    } catch (error) {
      throw new Error(error.message || 'Failed to update event');
    }
  },

  deleteEvent: async (eventId) => {
    try {
      console.log('Deleting event with ID:', eventId);
      return await apiClient(`/events/${eventId}`, {
        method: 'DELETE',
      });
    } catch (error) {
      throw new Error(error.message || 'Failed to delete event');
    }
  },

  cancelEvent: async (eventId) => {
    try {
      console.log('Cancelling event with ID:', eventId);
      return await apiClient(`/events/${eventId}/cancel`, {
        method: 'PATCH',
      });
    } catch (error) {
      throw new Error(error.message || 'Failed to cancel event');
    }
  },

  getVendorEvents: async () => {
    try {
      return await apiClient('/events/my-events', { method: 'GET' });
    } catch (error) {
      throw new Error(error.message || 'Failed to fetch vendor events');
    }
  },

  approveEvent: async (eventId) => {
    try {
      console.log('Approving event with ID:', eventId);
      return await apiClient(`/events/${eventId}/approve`, {
        method: 'PATCH',
      });
    } catch (error) {
      throw new Error(error.message || 'Failed to approve event');
    }
  },

  rejectEvent: async (eventId) => {
    try {
      console.log('Rejecting event with ID:', eventId);
      return await apiClient(`/events/${eventId}/reject`, {
        method: 'PATCH',
      });
    } catch (error) {
      throw new Error(error.message || 'Failed to reject event');
    }
  },

  getAdminStats: async () => {
    try {
      return await apiClient('/admin/stats', { method: 'GET' });
    } catch (error) {
      throw new Error(error.message || 'Failed to fetch admin statistics');
    }
  },

  getAllUsers: async () => {
    try {
      return await apiClient('/admin/users', { method: 'GET' });
    } catch (error) {
      throw new Error(error.message || 'Failed to fetch users');
    }
  },

  getAllBookings: async () => {
    try {
      return await apiClient('/admin/bookings', { method: 'GET' });
    } catch (error) {
      throw new Error(error.message || 'Failed to fetch all bookings');
    }
  },

  createBooking: async (eventId, ticketCount = 1) => {
    try {
      console.log('Creating booking with:', { eventId, ticketCount });
      return await apiClient('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          eventId: parseInt(eventId),
          ticketQuantity: parseInt(ticketCount), 
        }),
      });
    } catch (error) {
      throw new Error(error.message || 'Failed to create booking');
    }
  },

  getUserBookings: async () => {
    try {
      return await apiClient('/bookings/my-bookings', { method: 'GET' });
    } catch (error) {
      throw new Error(error.message || 'Failed to fetch user bookings');
    }
  },

  cancelBooking: async (bookingId) => {
    try {
      return await apiClient(`/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
      });
    } catch (error) {
      throw new Error(error.message || 'Failed to cancel booking');
    }
  },

  isAuthenticated: () => {
    const token = getToken();
    return !!token;
  },

  getStoredToken: getToken,
  setStoredToken: setToken,
  removeStoredToken: removeToken,
  getUserData: getUserData,
  setUserData: setUserData,
  removeUserData: removeUserData
};