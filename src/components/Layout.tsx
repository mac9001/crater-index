import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#141418" stroke="#a1a1aa" strokeWidth="1.2" />
              <circle cx="18" cy="19" r="11" fill="#0b0b0e" stroke="#d4d4d8" strokeWidth="1.3" />
              <ellipse cx="18" cy="19.5" rx="7" ry="4.8" fill="#1c1c22" stroke="#71717a" strokeWidth="0.9" />
              <path d="M26 6L18.8 18" stroke="#f97316" strokeWidth="2.1" strokeLinecap="round" />
              <circle cx="18.3" cy="18.7" r="2.2" fill="#f97316" />
            </svg>
            <span>Crater Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/impacts/">Impacts</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Craters &amp; Meteorites Index &middot; Open-data Earth impact atlas &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/impacts/">Impacts</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
