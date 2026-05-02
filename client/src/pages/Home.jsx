import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/client";
import ProblemCard from "../components/ProblemCard.jsx";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, p] = await Promise.all([api.get("/problems/stats"), api.get("/problems")]);
        setStats(s.data);
        setRecent(p.data.slice(0, 3));
      } catch {
        /* ignore on landing */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Civic engagement, reimagined.</span>
            <h1>
              Solve local problems, <span className="grad-text">together.</span>
            </h1>
            <p className="lead">
              CommunityOpus is a centralized platform where neighbours report community issues, suggest solutions,
              vote on the best ideas and track real implementation — from a damaged road to a water shortage.
            </p>
            <div className="hero-actions">
              {!user && (
                <Link to="/register" className="btn btn-primary btn-lg">
                  Join the community
                </Link>
              )}
              <Link to="/dashboard" className="btn btn-ghost btn-lg">
                Browse open issues →
              </Link>
            </div>
            <div className="hero-stats">
              <Stat value={stats?.total ?? "—"} label="issues reported" />
              <Stat value={stats?.totalSolutions ?? "—"} label="solutions suggested" />
              <Stat
                value={stats?.byStatus?.find((s) => s._id === "Resolved")?.count ?? "—"}
                label="problems resolved"
              />
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="orb orb-a" />
            <div className="orb orb-b" />
            <div className="glass-card float-a">
              <div className="glass-row">
                <span className="dot dot-green" />
                <strong>Pothole on 5th Street</strong>
              </div>
              <p className="muted small">12 solutions · 84 votes · In Progress</p>
            </div>
            <div className="glass-card float-b">
              <div className="glass-row">
                <span className="dot dot-blue" />
                <strong>Garbage piling near park</strong>
              </div>
              <p className="muted small">7 solutions · 41 votes · Acknowledged</p>
            </div>
            <div className="glass-card float-c">
              <div className="glass-row">
                <span className="dot dot-violet" />
                <strong>Water leak at block C</strong>
              </div>
              <p className="muted small">Marked · Tracking implementation</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>How it works</h2>
          <p className="muted">A simple, transparent flow — from report to resolution.</p>
        </div>
        <div className="steps">
          {[
            { n: "01", t: "Report", d: "Post a community issue with description and exact location." },
            { n: "02", t: "Suggest", d: "Neighbours suggest practical solutions to fix the problem." },
            { n: "03", t: "Vote", d: "The community votes for the most effective solution." },
            { n: "04", t: "Track", d: "Selected solution is marked and progress is tracked publicly." },
          ].map((s) => (
            <div key={s.n} className="step card">
              <span className="step-num">{s.n}</span>
              <h3>{s.t}</h3>
              <p className="muted">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head row">
          <div>
            <h2>Recent issues</h2>
            <p className="muted">A sample of what your neighbours are reporting.</p>
          </div>
          <Link to="/dashboard" className="btn btn-ghost">
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="loader">Loading recent issues…</div>
        ) : recent.length === 0 ? (
          <div className="empty card">
            <h3>No issues yet</h3>
            <p className="muted">Be the first to report a community problem and start the conversation.</p>
            <Link to="/post" className="btn btn-primary" style={{ marginTop: 12 }}>
              Report an issue
            </Link>
          </div>
        ) : (
          <div className="grid grid-3">
            {recent.map((p) => (
              <ProblemCard key={p._id} problem={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function Stat({ value, label }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
