import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { CATALOG } from "@/lib/grants/catalog";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="stage">
      <header className="stage-nav">
        <Link to="/" className="brand" aria-label="Grant fit, home">
          <svg className="mark" viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
            <rect width="64" height="64" rx="18" fill="#16130f" />
            <path fill="#f6f1e8" fillRule="evenodd" d="M32 12a20 20 0 1 0 .01 0zM32 20a12 12 0 1 1-.01 0z" />
            <path fill="#16130f" d="M33 27.5h22v10H33z" />
            <rect className="mark-bar" x="30" y="28.5" width="16" height="8" rx="4" fill="#d9230f" />
          </svg>
          <span>Grant fit</span>
        </Link>
        <nav className="stage-links" aria-label="Pages">
          <Link to="/" activeOptions={{ exact: true }}>
            Check
          </Link>
          <Link to="/fits">Directory</Link>
          <a href="https://github.com/medlabib/grant-fit">Source</a>
        </nav>
      </header>
      {children}
      <footer className="colophon inset-safe">
        <p>
          Updated daily with <a href="https://grok.com/">Grok</a>. A fit is not an approval.
        </p>
        <nav aria-label="Shelves">
          <Link to="/fits">Directory</Link>
          {CATALOG.map((group) => (
            <Link key={group.slug} to="/fits/$group" params={{ group: group.slug }}>
              {group.title}
            </Link>
          ))}
          <a href="https://github.com/medlabib/grant-fit">GitHub</a>
        </nav>
      </footer>
    </div>
  );
}
