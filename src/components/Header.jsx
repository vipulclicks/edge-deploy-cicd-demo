import { useState } from 'react';

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#workflow', label: 'Workflow' },
  { href: '#deployment', label: 'Deployment' },
  { href: '#team', label: 'Team' },
];

export default function Header({ hasAwsMetadata }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#home" className="brand" aria-label="EdgeDeploy Home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="26" height="26" fill="none">
              <path
                d="M7 10L16 5L25 10V22L16 27L7 22V10Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M7 10L16 15L25 10M16 15V27"
                stroke="#888888"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-text">
            <strong>EdgeDeploy</strong>
            <span className="brand-subtitle">CI/CD Monitor</span>
          </span>
        </a>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav
          id="primary-navigation"
          className={`primary-nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Primary navigation"
        >
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <span
            className={`header-mode-pill ${
              hasAwsMetadata ? 'is-aws' : 'is-local'
            }`}
          >
            {hasAwsMetadata ? 'AWS Build Artifact' : 'Local Preview'}
          </span>
        </nav>
      </div>
    </header>
  );
}
