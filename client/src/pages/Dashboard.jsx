import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import ProblemCard from "../components/ProblemCard.jsx";

const STATUS_OPTIONS = ["", "Reported", "Acknowledged", "In Progress", "Resolved", "Rejected"];
const CATEGORY_OPTIONS = ["", "Roads", "Water", "Waste", "Electricity", "Safety", "Public Infrastructure", "Other"];

export default function Dashboard() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ q: "", status: "", category: "", sort: "recent", mine: false });

  const load = async (params) => {
    setLoading(true);
    setError("");
    try {
      const search = new URLSearchParams();
      if (params.q) search.set("q", params.q);
      if (params.status) search.set("status", params.status);
      if (params.category) search.set("category", params.category);
      if (params.sort) search.set("sort", params.sort);
      if (params.mine) search.set("mine", "true");
      const { data } = await api.get(`/problems?${search.toString()}`);
      setProblems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const byStatus = problems.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});
    return { total: problems.length, ...byStatus };
  }, [problems]);

  const onSubmit = (e) => {
    e.preventDefault();
    load(filters);
  };

  return (
    <div className="container section">
      <div className="dash-head">
        <div>
          <h1>Community Dashboard</h1>
          <p className="muted">Browse, search and engage with problems reported by your neighbours.</p>
        </div>
        <Link to="/post" className="btn btn-primary">
          + Report a problem
        </Link>
      </div>

      <div className="stat-row">
        <Pill label="Total" value={counts.total} tone="default" />
        <Pill label="Reported" value={counts.Reported || 0} tone="reported" />
        <Pill label="Acknowledged" value={counts.Acknowledged || 0} tone="ack" />
        <Pill label="In Progress" value={counts["In Progress"] || 0} tone="progress" />
        <Pill label="Resolved" value={counts.Resolved || 0} tone="resolved" />
      </div>

      <form className="filters card" onSubmit={onSubmit}>
        <div className="filter-row">
          <input
            type="search"
            placeholder="Search title, description, location…"
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          />
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s ? `Status: ${s}` : "All statuses"}
              </option>
            ))}
          </select>
          <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c ? `Category: ${c}` : "All categories"}
              </option>
            ))}
          </select>
          <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="recent">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
          <label className="toggle">
            <input
              type="checkbox"
              checked={filters.mine}
              onChange={(e) => setFilters({ ...filters, mine: e.target.checked })}
            />
            <span>Only mine</span>
          </label>
          <button className="btn btn-primary">Apply</button>
        </div>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loader">Loading issues…</div>
      ) : problems.length === 0 ? (
        <div className="empty card">
          <h3>No issues match your filters</h3>
          <p className="muted">Try clearing filters or be the first to report one.</p>
          <Link to="/post" className="btn btn-primary" style={{ marginTop: 12 }}>
            Report an issue
          </Link>
        </div>
      ) : (
        <div className="grid grid-3">
          {problems.map((p) => (
            <ProblemCard key={p._id} problem={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function Pill({ label, value, tone }) {
  return (
    <div className={`pill pill-${tone}`}>
      <span className="pill-value">{value}</span>
      <span className="pill-label">{label}</span>
    </div>
  );
}
