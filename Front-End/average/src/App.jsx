import { useEffect, useState } from 'react'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'
import ApiPage from './pages/ApiPage'
import ProfilePage from './pages/ProfilePage'
import DashboardPage from './pages/DashboardPage'
import FriendsPage from './pages/FriendsPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import { useAuth } from './context/AuthContext'

const routes = {
  '/': HomePage,
  '/login': LoginPage,
  '/register': RegisterPage,
  '/dashboard': DashboardPage,
  '/friends': FriendsPage,
  '/api': ApiPage,
  '/profile': ProfilePage
}

function getCurrentPage() {
  const path = window.location.hash.slice(1) || '/'
  return routes[path] ? path : '/'
}

function App() {
  const [page, setPage] = useState(getCurrentPage)
  const { session } = useAuth()
  const hasSession = Boolean(session?.accessToken)
  const requiresSession = ['/dashboard', '/friends', '/api', '/profile'].includes(page)
  const Page = requiresSession && !hasSession ? LoginPage : routes[page]

  useEffect(() => {
    const updatePage = () => setPage(getCurrentPage())
    window.addEventListener('hashchange', updatePage)
    return () => window.removeEventListener('hashchange', updatePage)
  }, [])

  useEffect(() => {
    if (!requiresSession || hasSession) return
    window.location.hash = '#/login'
    setPage('/login')
  }, [requiresSession, hasSession])

  return (
    <div className="app-shell">
      <SiteHeader page={page} />
      <main><Page /></main>
      <SiteFooter />
    </div>
  )
}

export default App
