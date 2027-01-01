import { useEffect, useState } from 'react'
import Eyebrow from '../components/Eyebrow'
import { useAuth } from '../context/AuthContext'
import { callApi } from '../services/api'

function ProfilePage() {
  const { accessToken, session } = useAuth()
  const [profile, setProfile] = useState(session?.user || null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfile() {
      setLoading(true)
      setError('')
      try {
        const result = await callApi('/auth/profile', { token: accessToken })
        if (active) setProfile(result)
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    if (accessToken) loadProfile()
    return () => { active = false }
  }, [accessToken])

  return (
    <section className="dashboard page-wrap">
      <Eyebrow>Your account</Eyebrow>
      <h1>Profile</h1>
      <p className="hero-copy">Your account details.</p>
      <article className="stat-card profile-card" aria-live="polite">
        {loading && <p>Loading profile…</p>}
        {!loading && error && <p className="api-response-error">{error}</p>}
        {!loading && !error && profile && (
          <dl>
            <div><dt>Name</dt><dd>{profile.displayName || '—'}</dd></div>
            <div><dt>Email</dt><dd>{profile.email || '—'}</dd></div>
            <div><dt>Role</dt><dd>{profile.role || 'USER'}</dd></div>
          </dl>
        )}
      </article>
    </section>
  )
}

export default ProfilePage
