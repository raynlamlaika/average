import { useEffect, useState } from 'react'
import SiteHeader from './components/SiteHeader'
import SiteFooter from './components/SiteFooter'
import ApiPage from './pages/ApiPage'
import DashboardPage from './pages/DashboardPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

const routes = {
  '/': HomePage,
  '/login': LoginPage,
  '/register': RegisterPage,
  '/dashboard': DashboardPage,
  '/api': ApiPage,
}

function getCurrentPage() {
  const path = window.location.hash.slice(1) || '/'
  return routes[path] ? path : '/'
}

function App() {
  const [page, setPage] = useState(getCurrentPage)
  const Page = routes[page]

  useEffect(() => {
    const updatePage = () => setPage(getCurrentPage())
    window.addEventListener('hashchange', updatePage)
    return () => window.removeEventListener('hashchange', updatePage)
  }, [])

  return (
    <div className="app-shell">
      <SiteHeader page={page} />
      <main><Page /></main>
      <SiteFooter />
    </div>
  )
}

export default App
