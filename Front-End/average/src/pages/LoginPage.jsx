import { useState } from 'react'
import Eyebrow from '../components/Eyebrow'
import { loginAccount } from '../services/api'
import { useAuth } from '../context/AuthContext'

function LoginPage() {
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { setSession } = useAuth()

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    try {
      const session = await loginAccount({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      })
      setSession(session)
      setNotice(`Welcome back, ${session.user.displayName}.`)
    } catch (error) {
      setNotice(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="form-page page-wrap">
      <div className="form-card">
        <Eyebrow>Welcome back</Eyebrow>
        <h1>Hi, this is<br />the login page.</h1>
        <p className="form-copy">Log in to pick up where you left off.</p>
        <form onSubmit={handleSubmit}>
          <label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
          <label>Password<input type="password" name="password" placeholder="Your password" autoComplete="current-password" required /></label>
          <button className="button form-submit" type="submit" disabled={submitting}>{submitting ? 'Logging in…' : 'Log in'} <span aria-hidden="true">→</span></button>
        </form>
        {notice && <p className="form-notice" role="status">{notice}</p>}
        <p className="form-footer">New to Average? <a href="#/register">Create an account</a></p>
      </div>
    </section>
  )
}

export default LoginPage
