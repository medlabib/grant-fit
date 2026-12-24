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
        <p className="poster-kicker">
          Directory · updated daily with <a href="https://grok.com/">Grok</a>
        </p>
        <h1>More than the check can prove.</h1>
        <p className="poster-copy">
          Five shelves. Scored plans use the public GitHub profile. The rest are real offers whose rules are not visible there, so this site will not invent a verdict.
        </p>
      </section>
      <div className="sheet inset-safe">
        <ShelfIndex />
      </div>
    </Shell>
  );
}
