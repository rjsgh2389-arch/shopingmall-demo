import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fetchMe, loginUser } from '../api/users'
import {
  clearAuth,
  getStoredUser,
  getToken,
  saveAuth,
} from '../utils/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getToken())
  const [user, setUser] = useState(() => getStoredUser())
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = getToken()

      if (!savedToken) {
        setLoading(false)
        return
      }

      try {
        const userData = await fetchMe(savedToken)
        saveAuth(savedToken, userData)
        setToken(savedToken)
        setUser(userData)
      } catch {
        clearAuth()
        setToken(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [])

  const login = async (email, password) => {
    const { token: newToken, user: newUser } = await loginUser(email, password)

    saveAuth(newToken, newUser)
    setToken(newToken)
    setUser(newUser)

    return newUser
  }

  const logout = () => {
    clearAuth()
    setToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isLoggedIn: Boolean(token && user),
      login,
      logout,
    }),
    [token, user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
