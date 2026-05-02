import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

const STATUS_OPTIONS = ["Reported", "Acknowledged", "In Progress", "Resolved", "Rejected"];

export default function ProblemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [solutionText, setSolutionText] = useState("");
  const [commentText, setCommentText] = useState("");
  const [statusForm, setStatusForm] = useState({ status: "", note: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/problems/${id}`);
      setData(data);
      setStatusForm((s) => ({ ...s, status: data.problem.status }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <div className="container section"><div className="loader">Loading…</div></div>;
  if (error)
    return (
      <div className="container section">
        <div className="alert alert-error">{error}</div>
        <Link to="/dashboard" className="btn btn-ghost">← Back to dashboard</Link>
      </div>
    );
  if (!data) return null;

  const { problem, solutions, comments } = data;
  const isOwner = user && String(user.id) === String(problem.postedBy?._id);
  const isAuthority = user && ["authority", "admin"].includes(user.role);
  const canManage = isOwner || isAuthority;

  const submitSolution = async (e) => {
    e.preventDefault();
    if (!solutionText.trim()) return;
    setBusy(true);
    try {
      await api.post(`/problems/${id}/solutions`, { text: solutionText });
      setSolutionText("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setBusy(true);
    try {
      await api.post(`/problems/${id}/comments`, { text: commentText });
      setCommentText("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleVote = async (solutionId) => {
    if (!user) {
      navigate("/login", { state: { from: `/problems/${id}` } });
      return;
    }
    try {
      await api.post(`/solutions/${solutionId}/vote`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch(`/problems/${id}/status`, statusForm);
      setStatusForm({ ...statusForm, note: "" });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const selectSolution = async (solutionId) => {
    setBusy(true);
    try {
      await api.patch(`/problems/${id}/select-solution`, { solutionId });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const removeProblem = async () => {
    if (!confirm("Delete this problem and all its solutions/comments?")) return;
    try {
      await api.delete(`/problems/${id}`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container section">
      <Link to="/dashboard" className="back-link">← Back to dashboard</Link>

      <div className="detail-grid">
        <div>
          <header className="detail-head card">
            <div className="detail-head-row">
              <span className="chip">{problem.category}</span>
              <StatusBadge status={problem.status} />
            </div>
            <h1>{problem.title}</h1>
            <p className="muted">
              Posted by <strong>{problem.postedBy?.name}</strong> · 📍 {problem.location} ·{" "}
              {new Date(problem.createdAt).toLocaleString()}
            </p>
            <p className="detail-desc">{problem.description}</p>
            {canManage && (
              <div className="detail-actions">
                <button className="btn btn-danger" onClick={removeProblem}>
                  Delete problem
                </button>
              </div>
            )}
          </header>

          <section className="card">
            <div className="section-head row">
              <div>
                <h2>Suggested solutions</h2>
                <p className="muted">{solutions.length} suggestion(s) — vote for the best one.</p>
              </div>
            </div>

            {user ? (
              <form onSubmit={submitSolution} className="form inline-form">
                <textarea
                  rows={3}
                  placeholder="Describe a practical solution…"
                  value={solutionText}
                  onChange={(e) => setSolutionText(e.target.value)}
                />
                <button className="btn btn-primary" disabled={busy || !solutionText.trim()}>
                  Submit solution
                </button>
              </form>
            ) : (
              <p className="muted">
                <Link to="/login">Sign in</Link> to suggest a solution or vote.
              </p>
            )}

            <ul className="solution-list">
              {solutions.length === 0 && <li className="muted">No solutions yet — be the first to suggest one.</li>}
              {solutions.map((s) => {
                const isSelected = String(problem.selectedSolution?._id || problem.selectedSolution) === String(s._id);
                const hasVoted = user && (s.voters || []).some((v) => String(v) === String(user.id));
                return (
                  <li key={s._id} className={`solution ${isSelected ? "is-selected" : ""}`}>
                    <button
                      className={`vote-btn ${hasVoted ? "voted" : ""}`}
                      onClick={() => toggleVote(s._id)}
                      title={hasVoted ? "Remove vote" : "Vote up"}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 19V5M5 12l7-7 7 7" />
                      </svg>
                      <span>{s.voteCount}</span>
                    </button>
                    <div className="solution-body">
                      <p>{s.text}</p>
                      <div className="solution-meta">
                        <span className="muted small">
                          by {s.suggestedBy?.name} · {new Date(s.createdAt).toLocaleString()}
                        </span>
                        {isSelected && <span className="badge badge-selected">★ Selected</span>}
                      </div>
                      {canManage && (
                        <div className="solution-actions">
                          {!isSelected ? (
                            <button className="btn btn-ghost btn-sm" onClick={() => selectSolution(s._id)} disabled={busy}>
                              Mark as selected
                            </button>
                          ) : (
                            <button className="btn btn-ghost btn-sm" onClick={() => selectSolution(null)} disabled={busy}>
                              Unselect
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card">
            <h2>Discussion</h2>
            {user ? (
              <form onSubmit={submitComment} className="form inline-form">
                <input
                  type="text"
                  placeholder="Share your thoughts…"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button className="btn btn-primary" disabled={busy || !commentText.trim()}>
                  Post
                </button>
              </form>
            ) : (
              <p className="muted">
                <Link to="/login">Sign in</Link> to join the discussion.
              </p>
            )}
            <ul className="comment-list">
              {comments.length === 0 && <li className="muted">No comments yet.</li>}
              {comments.map((c) => (
                <li key={c._id} className="comment">
                  <span className="avatar">{c.author?.name?.charAt(0).toUpperCase()}</span>
                  <div>
                    <div className="comment-meta">
                      <strong>{c.author?.name}</strong>
                      <span className="muted small">{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <p>{c.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="detail-side">
          <div className="card">
            <h3>Implementation tracking</h3>
            <ol className="timeline">
              {problem.tracking
                .slice()
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((t) => (
                  <li key={t._id || t.createdAt}>
                    <div className="timeline-marker" />
                    <div>
                      <div className="timeline-row">
                        <StatusBadge status={t.status} />
                        <span className="muted small">{new Date(t.createdAt).toLocaleString()}</span>
                      </div>
                      {t.note && <p className="timeline-note">{t.note}</p>}
                      <span className="muted small">by {t.updatedBy?.name || "system"}</span>
                    </div>
                  </li>
                ))}
            </ol>

            {canManage && (
              <form onSubmit={updateStatus} className="form" style={{ marginTop: 16 }}>
                <label className="field">
                  <span>Update status</span>
                  <select
                    value={statusForm.status}
                    onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Note (optional)</span>
                  <input
                    type="text"
                    value={statusForm.note}
                    onChange={(e) => setStatusForm({ ...statusForm, note: e.target.value })}
                    placeholder="What changed?"
                  />
                </label>
                <button className="btn btn-primary btn-block" disabled={busy}>
                  Add update
                </button>
              </form>
            )}
          </div>

          <div className="card stats-card">
            <h3>At a glance</h3>
            <ul className="kv">
              <li><span>Status</span><strong><StatusBadge status={problem.status} /></strong></li>
              <li><span>Solutions</span><strong>{solutions.length}</strong></li>
              <li>
                <span>Total votes</span>
                <strong>{solutions.reduce((acc, s) => acc + (s.voteCount || 0), 0)}</strong>
              </li>
              <li><span>Comments</span><strong>{comments.length}</strong></li>
              <li><span>Reported</span><strong>{new Date(problem.createdAt).toLocaleDateString()}</strong></li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
