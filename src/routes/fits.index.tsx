import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { ShelfIndex } from "@/components/shelves";
import { DIRECTORY_DESCRIPTION, DIRECTORY_TITLE, pageMeta } from "@/lib/grants/seo";

export const Route = createFileRoute("/fits/")({
  component: Directory,
  head: () => pageMeta(DIRECTORY_TITLE, DIRECTORY_DESCRIPTION, "/fits"),
});

function Directory() {
  return (
    <Shell>
      <section className="poster inset-safe">
        <p className="poster-ghost" aria-hidden="true">
          fit
        </p>
        <p className="poster-kicker">Five shelves</p>
        <h1>Plans this check does not score.</h1>
        <p className="poster-copy">
          The scored plans use the public GitHub profile. The rest have rules that profile cannot show, so they stay listed, without a verdict.
        </p>
      </section>
      <div className="sheet inset-safe">
        <ShelfIndex />
      </div>
    </Shell>
  );
}
