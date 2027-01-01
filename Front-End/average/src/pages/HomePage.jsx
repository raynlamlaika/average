import Eyebrow from '../components/Eyebrow'

const chartHeights = [34, 52, 42, 68, 54, 82, 72, 94, 65, 80, 58, 100, 76, 88]

function HomePage() {
  return (
    <section className="landing page-wrap">
      <Eyebrow>Your work, in perspective</Eyebrow>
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
          {chartHeights.map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}
        </div>
        <div className="chart-labels"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div>
      </div>
      <div className="feature-row">
        <div><span className="feature-number">01</span><strong>Track your activity</strong><p>Keep a clear record of the work you do.</p></div>
        <div><span className="feature-number">02</span><strong>See your progress</strong><p>Turn everyday effort into a useful picture.</p></div>
        <div><span className="feature-number">03</span><strong>Share with friends</strong><p>Compare ratings and keep each other moving.</p></div>
      </div>
    </section>
  )
}

export default HomePage
