import Eyebrow from '../components/Eyebrow'

function FriendsPage() {
  return (
    <section className="dashboard page-wrap">
      <Eyebrow>Your community</Eyebrow>
      <h1>Friends</h1>
      <p className="hero-copy">Your friends and shared ratings will appear here.</p>
      <article className="stat-card friends-empty-state">
        <span>YOUR FRIENDS</span>
        <strong>No friends yet</strong>
        <p>Friend search and invitations will be available when the friends API is added.</p>
      </article>
    </section>
  )
}

export default FriendsPage
