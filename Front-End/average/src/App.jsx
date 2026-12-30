import { useEffect, useState } from 'react'

const pages = ['/', '/login', '/register', '/dashboard']

function getCurrentPage() {
  const page = window.location.hash.slice(1) || '/'
  return pages.includes(page) ? page : '/'
}

function App() {
  const [page, setPage] = useState(getCurrentPage)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const updatePage = () => {
      setPage(getCurrentPage())
      setNotice('')
    }
    window.addEventListener('hashchange', updatePage)
    return () => window.removeEventListener('hashchange', updatePage)
  }, [])

  function handleSubmit(event) {
    event.preventDefault()
    setNotice('This form is ready to connect to the API.')
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#/" aria-label="Average home">
          <span className="brand-mark">a</span><span>average</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className={page === '/' ? 'active' : ''} href="#/">Home</a>
          <a className={page === '/dashboard' ? 'active' : ''} href="#/dashboard">Dashboard</a>
        </nav>
        <div className="account-nav">
          <a className="login-link" href="#/login">Log in</a>
          <a className="button button-small" href="#/register">Get started</a>
        </div>
      </header>

      <main>
        {page === '/' && (
          <section className="landing page-wrap">
            <div className="eyebrow"><span className="status-dot" /> Your work, in perspective</div>
            <h1>Make progress<br /><span>easy to see.</span></h1>
            <p className="hero-copy">Hi, this is the landing page. Average helps you track your activities, see your progress, and compare ratings with friends.</p>
            <div className="hero-actions">
              <a className="button" href="#/register">Create your account <span aria-hidden="true">→</span></a>
              <a className="text-link" href="#/login">I already have an account</a>
            </div>
            <div className="preview-card" aria-label="Dashboard preview">
              <div className="preview-topline"><span>YOUR WEEK</span><span className="preview-period">Last 7 days⌄</span></div>
              <div className="preview-summary"><div><strong>12.8</strong><span>activity score</span></div><div className="change-pill">↑ 18% this week</div></div>
              <div className="chart" aria-hidden="true">
                {[34, 52, 42, 68, 54, 82, 72, 94, 65, 80, 58, 100, 76, 88].map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}
              </div>
              <div className="chart-labels"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div>
            </div>
            <div className="feature-row">
              <div><span className="feature-number">01</span><strong>Track your activity</strong><p>Keep a clear record of the work you do.</p></div>
              <div><span className="feature-number">02</span><strong>See your progress</strong><p>Turn everyday effort into a useful picture.</p></div>
              <div><span className="feature-number">03</span><strong>Share with friends</strong><p>Compare ratings and keep each other moving.</p></div>
            </div>
          </section>
        )}

        {page === '/login' && (
          <section className="form-page page-wrap">
            <div className="form-card">
              <div className="eyebrow"><span className="status-dot" /> Welcome back</div>
              <h1>Hi, this is<br />the login page.</h1>
              <p className="form-copy">Log in to pick up where you left off.</p>
              <form onSubmit={handleSubmit}>
                <label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
                <label>Password<input type="password" name="password" placeholder="Your password" autoComplete="current-password" required /></label>
                <button className="button form-submit" type="submit">Log in <span aria-hidden="true">→</span></button>
              </form>
              {notice && <p className="form-notice" role="status">{notice}</p>}
              <p className="form-footer">New to Average? <a href="#/register">Create an account</a></p>
            </div>
          </section>
        )}

        {page === '/register' && (
          <section className="form-page page-wrap">
            <div className="form-card">
              <div className="eyebrow"><span className="status-dot" /> Start tracking</div>
              <h1>Hi, this is<br />the register page.</h1>
              <p className="form-copy">Create an account and make your progress visible.</p>
              <form onSubmit={handleSubmit}>
                <label>Your name<input type="text" name="displayName" placeholder="How should we call you?" autoComplete="name" /></label>
                <label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
                <label>Password<input type="password" name="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required /></label>
                <button className="button form-submit" type="submit">Create account <span aria-hidden="true">→</span></button>
              </form>
              {notice && <p className="form-notice" role="status">{notice}</p>}
              <p className="form-footer">Already registered? <a href="#/login">Log in</a></p>
            </div>
          </section>
        )}

        {page === '/dashboard' && (
          <section className="dashboard page-wrap">
            <div className="eyebrow"><span className="status-dot" /> Your overview</div>
            <h1>Hi, this is<br />the dashboard.</h1>
            <p className="hero-copy">Your activity and ratings will show up here.</p>
            <div className="dashboard-grid">
              <article className="stat-card"><span>ACTIVITY SCORE</span><strong>—</strong><p>Log your first activity to get started.</p></article>
              <article className="stat-card"><span>THIS WEEK</span><strong>0 <small>activities</small></strong><p>Your weekly progress will appear here.</p></article>
              <article className="stat-card friends-card"><span>FRIENDS</span><strong>Find your people</strong><p>Friend ratings will appear here.</p><a href="#/register">Set up your account →</a></article>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer"><a className="brand footer-brand" href="#/">average</a><span>Progress adds up.</span></footer>
    </div>
  )
}

export default App
