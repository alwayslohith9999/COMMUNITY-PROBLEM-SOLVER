import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="nav">
      <div className="nav-inner container">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="28" height="28">
              <defs>
                <linearGradient id="ng" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="14" fill="url(#ng)" />
              <path
                d="M16 36c0-8.8 7.2-16 16-16s16 7.2 16 16c0 4.8-2.2 9.1-5.6 12L32 56l-10.4-8C18.2 45.1 16 40.8 16 36z"
                fill="#fff"
                opacity=".95"
              />
              <circle cx="32" cy="35" r="6" fill="url(#ng)" />
            </svg>
          </span>
          <span className="brand-text">
            Community<span className="brand-accent">Problems</span>
          </span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/dashboard">Browse Issues</NavLink>
          {user && <NavLink to="/post">Report Issue</NavLink>}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="nav-user" title={user.email}>
                <span className="avatar">{user.name?.charAt(0).toUpperCase()}</span>
                <span className="nav-username">{user.name}</span>
              </span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">
                Login
              </Link>
              <Link className="btn btn-primary" to="/register">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
