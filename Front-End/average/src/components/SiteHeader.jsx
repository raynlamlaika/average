function SiteHeader({ page }) {
  return (
    <header className="topbar">
      <a className="brand" href="#/" aria-label="Average home">
        <span className="brand-mark">a</span><span>average</span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <a className={page === '/' ? 'active' : ''} href="#/">Home</a>
        <a className={page === '/dashboard' ? 'active' : ''} href="#/dashboard">Dashboard</a>
        <a className={page === '/api' ? 'active' : ''} href="#/api">API</a>
      </nav>
      <div className="account-nav">
        <a className="login-link" href="#/login">Log in</a>
        <a className="button button-small" href="#/register">Get started</a>
      </div>
    </header>
  )
}

export default SiteHeader
