import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api, getAccessToken, clearTokens } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const checkAuth = useCallback(async () => {
    const token = getAccessToken()
    if (!token) {
      setIsLoading(false)
      setIsAuthenticated(false)
      return false
    }

    try {
      const response = await api.auth.me()
      if (response?.data) {
        setUser(response.data)
        setIsAuthenticated(true)
        setIsLoading(false)
        return true
      }
    } catch (error) {
      console.error('Auth check failed:', error)
    }

    setIsLoading(false)
    setIsAuthenticated(false)
    return false
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const login = async (email, password) => {
    try {
      const response = await api.auth.login(email, password)
      if (response?.data?.access) {
        setUser(response.data.user || null)
        setIsAuthenticated(true)
        return { success: true }
      }
      return { success: false, error: response?.error?.message || 'Login failed' }
    } catch (error) {
      return { success: false, error: 'An error occurred. Please try again.' }
    }
  }

  const logout = async () => {
    try {
      await api.auth.logout()
    } catch (error) {
      clearTokens()
    }
    setUser(null)
    setIsAuthenticated(false)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
