import Eyebrow from '../components/Eyebrow'

function DashboardPage() {
  return (
    <section className="dashboard page-wrap">
      <Eyebrow>Your overview</Eyebrow>
      <h1>Hi, this is<br />the dashboard.</h1>
      <p className="hero-copy">Your activity and ratings will show up here.</p>
      <div className="dashboard-grid">
        <article className="stat-card"><span>ACTIVITY SCORE</span><strong>—</strong><p>Log your first activity to get started.</p></article>
        <article className="stat-card"><span>THIS WEEK</span><strong>0 <small>activities</small></strong><p>Your weekly progress will appear here.</p></article>
        <article className="stat-card friends-card"><span>FRIENDS</span><strong>Find your people</strong><p>Friend ratings will appear here.</p><a href="#/register">Set up your account →</a></article>
      </div>
    </section>
  )
}

export default DashboardPage
