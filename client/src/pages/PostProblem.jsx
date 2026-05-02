import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

const CATEGORIES = ["Roads", "Water", "Waste", "Electricity", "Safety", "Public Infrastructure", "Other"];

export default function PostProblem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", description: "", location: "", category: "Other" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/problems", form);
      navigate(`/problems/${data._id}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section narrow">
      <div className="card form-card">
        <h1>Report a community problem</h1>
        <p className="muted">
          Be specific. A clear description and accurate location help neighbours suggest better solutions.
        </p>
        <form onSubmit={onSubmit} className="form">
          <label className="field">
            <span>Title</span>
            <input
              required
              minLength={5}
              maxLength={140}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Large pothole on 5th Cross Street"
            />
          </label>
          <div className="grid grid-2">
            <label className="field">
              <span>Location</span>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Street, area, landmark"
              />
            </label>
            <label className="field">
              <span>Category</span>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Description</span>
            <textarea
              required
              minLength={10}
              maxLength={4000}
              rows={6}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the problem, when it started, who is affected, and any context that might help."
            />
          </label>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Posting…" : "Post Problem"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
