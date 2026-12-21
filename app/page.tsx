export default function Home() {
  const stages = [
    ["01", "Discover software", "Find AI tools, SaaS products and business software across industries and markets."],
    ["02", "Understand the product", "Study official feature pages, demos, docs, pricing, reviews and public customer feedback."],
    ["03", "Find the opportunity", "Identify repeated customer pain points, underserved workflows and realistic differentiation."],
    ["04", "Design our product", "Create an original product specification, architecture, feature plan and delivery estimate."],
    ["05", "Build and verify", "Develop in an isolated branch, test functionality, scan dependencies and review security."],
    ["06", "Prepare the business", "Draft target segments, positioning, operating-cost assumptions, business model and demo."],
    ["07", "Find potential customers", "Research matching companies and public professional contacts; prepare tailored outreach for approval."]
  ];
  return (
    <main className="shell">
      <nav className="nav"><div className="brand"><span className="brand-mark">N</span>NEXORA <span className="muted">AI</span></div><span className="status"><i /> Business Engine · Foundation</span></nav>
      <section className="hero">
        <p className="eyebrow">AUTONOMOUS SOFTWARE BUSINESS ENGINE</p>
        <h1>Discover problems.<br/><span>Build products. Find customers.</span></h1>
        <p className="intro">NEXORA AI researches the public software market, finds real business problems, designs original software solutions and prepares customer opportunities. You control the final price and approve every external sale.</p>
        <div className="actions"><a className="primary" href="/engine">Open Engine Console <span>↗</span></a><a className="secondary" href="#workflow">Explore workflow</a><a className="secondary" href="https://github.com/thelegendarylivings-6726/nexora-ai">View source code</a></div>
      </section>
      <section className="notice"><div><strong>Operating rule</strong><p>Public information only. No copying proprietary code, private data or protected assets. No paid API usage, customer outreach, contracts or payments without your approval.</p></div><span className="pill">HUMAN CONTROL</span></section>
      <section id="workflow" className="modules">
        <div className="section-heading"><p className="eyebrow">END-TO-END WORKFLOW</p><h2>One pipeline from research to revenue.</h2></div>
        <div className="cards">
          {stages.map(([n,title,desc]) => <article className="card" key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p></article>)}
        </div>
      </section>
      <section className="notice"><div><strong>Your decision point</strong><p>NEXORA prepares the product, business model, customer list and recommended pricing evidence. You choose the selling price and approve the offer before it goes to a customer.</p></div><span className="pill">PRICE BY OWNER</span></section>
      <footer><span>NEXORA AI · SOFTWARE BUSINESS ENGINE</span><span>Research first. Evidence always. Approval before action.</span></footer>
    </main>
  );
}