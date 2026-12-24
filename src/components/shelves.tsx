import { Link } from "@tanstack/react-router";
import { CATALOG } from "@/lib/grants/catalog";

export function ShelfIndex() {
  return (
    <nav className="index" aria-label="Shelves">
      {CATALOG.map((group, index) => (
        <Link key={group.slug} to="/fits/$group" params={{ group: group.slug }} className="index-row">
          <span className="index-num">{String(index + 1).padStart(2, "0")}</span>
          <span className="index-title">
            {group.title}
            <span className="index-count">{group.items.length}</span>
          </span>
          <span className="index-lede">{group.lede}</span>
        </Link>
      ))}
    </nav>
  );
}

export function NameTape() {
  const line = CATALOG.flatMap((group) => group.items.map((item) => item.name)).join("   ·   ");
  return (
    <div className="tape" aria-hidden="true">
      <div className="tape-track">
        <p>{line}</p>
        <p>{line}</p>
      </div>
    </div>
  );
}
