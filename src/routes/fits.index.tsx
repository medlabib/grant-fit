import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { ShelfIndex } from "@/components/shelves";

export const Route = createFileRoute("/fits/")({
  component: Directory,
  head: () => ({
    meta: [
      { title: "Free plans for developers | Grant fit" },
      {
        name: "description",
        content:
          "A directory of free AI seats, review tools, project credits, and plans any developer can use. The GitHub check scores only what a public profile can prove.",
      },
    ],
  }),
});

function Directory() {
  return (
    <Shell>
      <section className="poster inset-safe">
        <p className="poster-ghost" aria-hidden="true">
          fit
        </p>
        <p className="poster-kicker">Directory</p>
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
