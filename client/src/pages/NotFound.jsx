import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container section narrow">
      <div className="card empty">
        <h1>404</h1>
        <p className="muted">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 12 }}>
          Back home
        </Link>
      </div>
    </div>
  );
}
