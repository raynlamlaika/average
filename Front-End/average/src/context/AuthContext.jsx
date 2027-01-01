import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { callApi } from '../services/api'

const AuthContext = createContext(null)
const STORAGE_KEY = 'averageSession'

function readStoredSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

function getTokenExpiry(token) {
  try {
    const encodedPayload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    return JSON.parse(atob(encodedPayload)).exp * 1000
  } catch {
    return 0
  }
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(readStoredSession)

  const setSession = useCallback((nextSession) => {
    if (!nextSession?.accessToken || !nextSession?.refreshToken) {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem('accessToken')
      setSessionState(null)
      return
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
    // Keep this key for existing callers that only need an access token.
    localStorage.setItem('accessToken', nextSession.accessToken)
    setSessionState(nextSession)
  }, [])

  const clearSession = useCallback(() => setSession(null), [setSession])

  const signOut = useCallback(async () => {
    if (session?.accessToken && session?.refreshToken) {
      try {
        await callApi('/auth/logout', {
          method: 'POST',
          body: { refreshToken: session.refreshToken },
          token: session.accessToken,
        })
      } catch (error) {
        console.error('Logout request failed:', error)
      }
    }
    clearSession()
  }, [session, clearSession])

  useEffect(() => {
    if (!session?.refreshToken || !session?.accessToken) return undefined

    const refreshInMs = Math.max(0, getTokenExpiry(session.accessToken) - Date.now() - 60_000)
    const timer = window.setTimeout(async () => {
      try {
        const nextSession = await callApi('/auth/refresh-token', {
          method: 'POST',
          body: { refreshToken: session.refreshToken },
        })
        setSession(nextSession)
      } catch {
        clearSession()
      }
    }, refreshInMs)

    return () => window.clearTimeout(timer)
  }, [session, setSession, clearSession])

  const value = {
    session,
    accessToken: session?.accessToken || '',
    setSession,
    clearSession,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
