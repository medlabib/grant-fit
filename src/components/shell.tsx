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
          <a className="source" href="https://github.com/medlabib/grant-fit" aria-label="Source">
            <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"
              />
            </svg>
          </a>
        </nav>
      </header>
      {children}
      <footer className="site-foot inset-safe">
        <div className="site-foot-brand">
          <p className="site-foot-name">Grant fit</p>
          <p>Type a GitHub username. The page reads the public profile and says which free plans are worth a form.</p>
        </div>
        <nav aria-label="Check">
          <p className="site-foot-label">Check</p>
          <Link to="/">Username</Link>
          <a href="https://github.com/medlabib/grant-fit">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"
              />
            </svg>
            Source
          </a>
        </nav>
        <nav aria-label="Directory">
          <p className="site-foot-label">Directory</p>
          <Link to="/fits">All shelves</Link>
          {CATALOG.map((group) => (
            <Link key={group.slug} to="/fits/$group" params={{ group: group.slug }}>
              {group.title}
            </Link>
          ))}
        </nav>
        <p className="site-foot-note">
          A fit is not an approval. The check calls the public GitHub API. The result stays in this browser.
        </p>
      </footer>
    </div>
  );
}
