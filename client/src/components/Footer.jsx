export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>CommunityOpus</strong>
          <p className="muted">A civic platform to report, discuss & resolve local problems together.</p>
        </div>
        <div className="footer-meta">
          <span className="muted">A.Javeed; </span>
          <span className="muted">Contact-9392636575; </span>
          <span className="muted">Contact-akbarjaveed1432@gmail.com; </span>
          <span className="muted">© {new Date().getFullYear()} Community Problems </span>
        </div>
      </div>
    </footer>
  );
}
