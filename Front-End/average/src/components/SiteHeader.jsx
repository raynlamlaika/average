import { useAuth } from '../context/AuthContext'

function SiteHeader({ page }) {
  const { session, signOut } = useAuth()

  return (
    <header className="topbar">
      <a className="brand" href="#/" aria-label="Average home">
        <span className="brand-mark">a</span><span>average</span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <a className={page === '/' ? 'active' : ''} href="#/">Home</a>
        <a className={page === '/dashboard' ? 'active' : ''} href="#/dashboard">Dashboard</a>
        <a className={page === '/friends' ? 'active' : ''} href="#/friends">Friends</a>
        <a className={page === '/profile' ? 'active' : ''} href="#/profile">Profile</a>
        <a className={page === '/api' ? 'active' : ''} href="#/api">API</a>
      </nav>
      <div className="account-nav">
        {session?.accessToken ? (
          <button className="button button-small" type="button" onClick={() => void signOut()}>Log out</button>
        ) : (
          <><a className="login-link" href="#/login">Log in</a><a className="button button-small" href="#/register">Get started</a></>
        )}
      </div>
    </header>
  )
}

export default SiteHeader
