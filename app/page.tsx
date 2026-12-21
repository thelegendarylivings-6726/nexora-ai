async function getStatus() {
  try {
    const response = await fetch(new URL("/api/health", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"), { cache: "no-store" });
    if (!response.ok) return "Degraded";
    const data = await response.json();
    return data.status === "ok" ? "Online" : "Degraded";
  } catch {
    return "Starting";
  }
}

export default async function Home() {
  const status = await getStatus();
  const modelReady = Boolean(process.env.AI_PROVIDER && process.env.AI_API_KEY);
  return (
    <main className="shell">
      <nav className="nav"><div className="brand"><span className="brand-mark">N</span>NEXORA <span className="muted">AI</span></div><span className="status"><i /> Platform {status}</span></nav>
      <section className="hero">
        <p className="eyebrow">INTELLIGENCE • AUTOMATION • CONTROL</p>
        <h1>Your AI workspace.<br/><span>Built to evolve safely.</span></h1>
        <p className="intro">A modular platform for research, creation, coding and responsible automation — with testing and human approval at its core.</p>
        <div className="actions"><a className="primary" href="#modules">Explore the platform <span>↗</span></a><a className="secondary" href="https://github.com/thelegendarylivings-6726/nexora-ai">View source code</a></div>
      </section>
      <section className="notice"><div><strong>AI model connection</strong><p>{modelReady ? "Provider configuration detected. Runtime verification is still required." : "Not connected yet. No paid model or API is enabled. Add a provider only after choosing a free or approved option."}</p></div><span className="pill">{modelReady ? "CONFIGURED" : "NOT CONNECTED"}</span></section>
      <section id="modules" className="modules">
        <div className="section-heading"><p className="eyebrow">CORE MODULES</p><h2>One system. Clear boundaries.</h2></div>
        <div className="cards">
          {[
            ["01","AI Core","Provider-neutral model routing; no hidden paid calls."],
            ["02","Research Engine","Public-source research with source tracking."],
            ["03","Build Engine","Create original code and product prototypes."],
            ["04","Testing & Security","Automated tests, dependency audits and secret checks."],
            ["05","Safe Upgrades","Backups, review gates, staged releases and rollback plans."],
            ["06","Market Intelligence","Compare public features, pricing and customer feedback."]
          ].map(([n,title,desc]) => <article className="card" key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p></article>)}
        </div>
      </section>
      <footer><span>NEXORA AI · FOUNDATION BUILD</span><span>Autonomy with safeguards.</span></footer>
    </main>
  );
}