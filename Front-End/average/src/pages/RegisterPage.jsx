import { useState } from 'react'
import Eyebrow from '../components/Eyebrow'
import { registerAccount } from '../services/api'
import { useAuth } from '../context/AuthContext'

function RegisterPage() {
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { setSession } = useAuth()

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    try {
      const result = await registerAccount({
        name: String(form.get('name')).trim(),
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      })
      setSession(result)
      setNotice(`Account created. Signed in as ${result.user.displayName}.`)
    } catch (error) {
      setNotice(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="form-page page-wrap">
      <div className="form-card">
        <Eyebrow>Start tracking</Eyebrow>
        <h1>Hi, this is<br />the register page.</h1>
        <p className="form-copy">Create an account and make your progress visible.</p>
        <form onSubmit={handleSubmit}>
          <label>Your name<input type="text" name="name" placeholder="How should we call you?" autoComplete="name" required /></label>
          <label>Email address<input type="email" name="email" placeholder="you@example.com" autoComplete="email" required /></label>
          <label>Password<input type="password" name="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required /></label>
          <button className="button form-submit" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'} <span aria-hidden="true">→</span></button>
        </form>
        {notice && <p className="form-notice" role="status">{notice}</p>}
        <p className="form-footer">Already registered? <a href="#/login">Log in</a></p>
      </div>
    </section>
  )
}

export default RegisterPage
