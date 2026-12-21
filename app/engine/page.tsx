"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type EngineOutput = {
  status?: string;
  jobId?: string;
  model?: string;
  result?: Record<string, unknown>;
  sources?: Array<{ title: string; url: string }>;
  queries?: string[];
  error?: string;
};

export default function EnginePage() {
  const [ownerKey, setOwnerKey] = useState("");
  const [brief, setBrief] = useState("Research the global AI and SaaS software market. Find recurring business problems with strong evidence, identify underserved customer workflows, and propose original software products NEXORA could build. Include target customers, competitors, MVP features, technical architecture, validation plan, risks, and business model hypotheses. Use current public sources.");
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState<EngineOutput | null>(null);
  const [error, setError] = useState("");

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setOutput(null);
    try {
      const response = await fetch("/api/engine/run", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${ownerKey}` },
        body: JSON.stringify({ brief })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Engine request failed.");
      setOutput(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to run the engine.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <nav className="nav"><Link className="brand" href="/">NEXORA <span className="muted">AI</span></Link><span className="status"><i /> OWNER CONSOLE</span></nav>
      <section className="hero">
        <p className="eyebrow">AUTONOMOUS RESEARCH & PRODUCT ENGINE</p>
        <h1>Give NEXORA a task.<br/><span>Review evidence-backed output.</span></h1>
        <p className="intro">Gemini 3.8 Flash with Google Search grounding researches current public information and creates a structured software opportunity and product plan. It does not contact customers, spend money, or deploy changes.</p>
      </section>
      <section className="engine-panel">
        <form onSubmit={run}>
          <label htmlFor="ownerKey">Owner access key</label>
          <input id="ownerKey" type="password" autoComplete="current-password" value={ownerKey} onChange={(e) => setOwnerKey(e.target.value)} required minLength={32} placeholder="Paste the NEXORA_OWNER_KEY configured in Vercel" />
          <label htmlFor="brief">Task for NEXORA AI</label>
          <textarea id="brief" value={brief} onChange={(e) => setBrief(e.target.value)} required minLength={10} maxLength={4000} rows={8} />
          <button className="primary" type="submit" disabled={busy || ownerKey.length < 32 || brief.trim().length < 10}>{busy ? "Researching public sources…" : "Run Autonomous Research"}</button>
        </form>
        <p className="engine-note">The owner key stays in this page&apos;s memory only; it is not saved to browser storage. Never share it. AI usage is subject to the Google AI Studio free-tier limits configured on your project.</p>
      </section>
      {error && <section className="notice"><div><strong>Engine response</strong><p>{error}</p></div></section>}
      {output && <section className="result-panel">
        <div className="section-heading"><p className="eyebrow">COMPLETED ANALYSIS · {output.model}</p><h2>Research result</h2><p className="engine-note">Job ID: {output.jobId}</p></div>
        <pre>{JSON.stringify(output.result, null, 2)}</pre>
        <h3>Grounded sources</h3>
        <ul>{(output.sources || []).map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul>
        {!!output.queries?.length && <p className="engine-note">Search queries: {output.queries.join(" · ")}</p>}
      </section>}
      <footer><Link href="/">NEXORA AI</Link><span>Human approval required for external actions.</span></footer>
    </main>
  );
}
