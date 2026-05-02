import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge.jsx";

function timeAgo(date) {
  const d = new Date(date);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString();
}

export default function ProblemCard({ problem }) {
  return (
    <Link to={`/problems/${problem._id}`} className="card problem-card">
      <div className="card-head">
        <div className="card-meta">
          <span className="chip">{problem.category}</span>
          <StatusBadge status={problem.status} />
        </div>
        <span className="muted small">{timeAgo(problem.createdAt)}</span>
      </div>
      <h3 className="card-title">{problem.title}</h3>
      <p className="card-desc">{problem.description}</p>
      <div className="card-foot">
        <span className="meta-item">
          <Icon name="pin" /> {problem.location}
        </span>
        <span className="meta-item">
          <Icon name="bulb" /> {problem.solutionCount || 0} solutions
        </span>
        <span className="meta-item">
          <Icon name="thumb" /> {problem.totalVotes || 0} votes
        </span>
        <span className="meta-item muted">
          by {problem.postedBy?.name || "Anonymous"}
        </span>
      </div>
    </Link>
  );
}

function Icon({ name }) {
  const common = { width: 14, height: 14, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  if (name === "pin")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M12 22s7-7.58 7-13a7 7 0 1 0-14 0c0 5.42 7 13 7 13z" />
        <circle cx="12" cy="9" r="2.5" />
      </svg>
    );
  if (name === "bulb")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M9 18h6M10 22h4M12 2a7 7 0 0 1 4 12.7V17H8v-2.3A7 7 0 0 1 12 2z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M7 22V11l5-9 1.5 1.5L12 8h7a2 2 0 0 1 2 2v3l-3 9H7z" />
    </svg>
  );
}
