import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

const base = import.meta.env.BASE_URL;

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="stage">
      <header className="stage-nav">
        <Link to="/" className="brand" aria-label="Grant fit, home">
          <img src={`${base}logo.svg`} alt="" width={32} height={32} />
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
    </div>
  );
}
