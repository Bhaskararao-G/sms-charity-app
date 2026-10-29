import { useEffect, useState } from 'react';

const money = (value, currency) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency, maximumFractionDigits: 0
}).format(value);

export default function App() {
  const [campaigns, setCampaigns] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    async function loadCampaigns() {
      try {
        const response = await fetch('/api/campaigns', { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load campaigns');
        const { data } = await response.json();
        if (!Array.isArray(data)) throw new Error('Invalid campaign response');
        setCampaigns(data);
        setStatus('success');
      } catch (error) {
        if (error.name !== 'AbortError') setStatus('error');
      }
    }
    loadCampaigns();
    return () => controller.abort();
  }, [attempt]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="header container">
        <a className="brand" href="/" aria-label="SMS Charity home"><span className="brand-icon" aria-hidden="true">✳</span> SMS Charity</a>
        <a className="nav-link" href="#campaigns">Explore campaigns ↗</a>
      </header>
      <main id="main" className="container">
        <section className="hero">
          <div>
            <p className="eyebrow">TOGETHER, FOR OUR COMMUNITY</p>
            <h1>Small acts.<br /><em>Lasting change.</em></h1>
            <p className="hero-copy">A better tomorrow starts with the care we give today. Discover causes that bring education, nourishment, and health to our communities.</p>
            <a className="button" href="#campaigns">Find a cause ↓</a>
          </div>
          <aside className="mission">
            <span className="mission-symbol" aria-hidden="true">✳</span>
            <p>Every community<br />deserves to thrive.</p>
            <span>Education · Food · Healthcare</span>
          </aside>
        </section>
        <section id="campaigns" className="campaigns" aria-labelledby="campaign-heading">
          <div className="section-heading"><div><p className="eyebrow">GIVE HOPE A PLACE TO GROW</p><h2 id="campaign-heading">Causes close to home</h2></div><span className="badge">Demo campaigns</span></div>
          <div aria-live="polite" aria-busy={status === 'loading'}>
            {status === 'loading' && <p className="notice" role="status">Loading campaigns…</p>}
            {status === 'error' && <div className="notice" role="alert"><p>We couldn’t load the campaigns. Please check that the backend is running.</p><button className="button" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div>}
            {status === 'success' && campaigns.length === 0 && <p className="notice">There are no campaigns to show yet.</p>}
            {status === 'success' && <div className="campaign-grid">{campaigns.map((campaign, index) => (
              <article className={`campaign-card theme-${index % 3}`} key={campaign.id}>
                <div className="card-art" aria-hidden="true"><span>{['✺', '◒', '✚'][index % 3]}</span><span className="art-label">{campaign.category}</span></div>
                <div className="card-body"><p className="eyebrow">{campaign.category}</p><h3>{campaign.title}</h3><p className="description">{campaign.description}</p>
                  <label className="sr-only" htmlFor={`progress-${campaign.id}`}>{campaign.title} funding progress</label>
                  <progress id={`progress-${campaign.id}`} max={campaign.goal} value={Math.min(campaign.raised, campaign.goal)} />
                  <div className="funding"><strong>{money(campaign.raised, campaign.currency)} <span>raised</span></strong><span>of {money(campaign.goal, campaign.currency)}</span></div>
                </div>
              </article>
            ))}</div>}
          </div>
        </section>
      </main>
      <footer className="container footer"><span>SMS Charity · Small acts, lasting change.</span><span>Starter demo · No donations are collected.</span></footer>
    </>
  );
}
