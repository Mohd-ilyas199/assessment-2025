'use client'
import React, { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../lib/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [events, setEvents] = useState([])
  const [userBookings, setUserBookings] = useState([])

  useEffect(() => {
    const initializeAuth = async () => {
      const token = api.getStoredToken()
      const storedUserData = api.getUserData()
      
      if (token) {
        if (storedUserData) {
          setUser(storedUserData)
        }
        
        try {
          const response = await api.verifyToken()
          const userData = response.data.user || response.data
          if (userData) {
            setUser(userData)
            api.setUserData(userData)
          }
        } catch (error) {
          console.error('Token verification failed:', error)
          if (!storedUserData) {
            const defaultUser = { 
              authenticated: true, 
              role: 'USER',
              name: 'User'
            }
            setUser(defaultUser)
            api.setUserData(defaultUser)
          }
        }
      }
      
      setLoading(false)
    }

    initializeAuth()
  }, [])

  const loadEvents = async () => {
    if (!user) return

    try {
      const response = await api.getEvents()
      setEvents(response.data || [])
    } catch (error) {
      console.error('Failed to load events:', error)
    }
  }

  const loadUserBookings = async () => {
    if (!user) return

    try {
      const response = await api.getUserBookings()
      setUserBookings(response.data || [])
    } catch (error) {
      console.error('Failed to load bookings:', error)
    }
  }

  const login = async (email, password) => {
    try {
      const response = await api.login(email, password)
      const userData = response.data.user || response.data
      if (userData) {
        setUser(userData)
        api.setUserData(userData)
        return { success: true }
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.message || 'Login failed' 
      }
    }
  }

  const register = async (name, email, password) => {
    try {
      const response = await api.register(name, email, password)
      const userData = response.data.user || response.data
      if (userData) {
        setUser(userData)
        api.setUserData(userData)
        return { success: true }
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.message || 'Registration failed' 
      }
    }
  }

  const logout = () => {
    api.logout()
    setUser(null)
    setUserBookings([])
    setEvents([])
  }

  const value = {
    user,
    loading,
    events,
    userBookings,
    loadEvents,
    loadUserBookings,
    login,
    register,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}