import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { catalogGroup } from "@/lib/grants/catalog";
import { SITE, pageMeta } from "@/lib/grants/seo";

export const Route = createFileRoute("/fits/$group")({
  component: GroupPage,
  loader: ({ params }) => {
    const group = catalogGroup(params.group);
    if (!group) throw notFound();
    return group;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageMeta(
          `${loaderData.title} | Grant fit`,
          `${loaderData.lede} Updated daily with Grok.`,
          `/fits/${loaderData.slug}`,
        )
      : { meta: [] },
});

function GroupPage() {
  const group = Route.useLoaderData();
  return (
    <Shell>
      <section className="poster inset-safe">
        <p className="poster-ghost" aria-hidden="true">
          fit
        </p>
        <p className="poster-kicker">
          <Link to="/fits">Directory</Link>
          <span> · updated daily with </span>
          <a href="https://grok.com/">Grok</a>
        </p>
        <h1>{group.title}</h1>
        <p className="poster-copy">{group.lede}</p>
      </section>
      <div className="sheet inset-safe">
        <ul className="stack">
          {group.items.map((item) => (
            <li key={item.name} className="ticket" data-kind={item.scored ? "scored" : "listed"}>
              <div className="ticket-stub">
                <span>{item.scored ? "Scored" : "Listed"}</span>
              </div>
              <div className="ticket-body">
                <h2>{item.name}</h2>
                <p>{item.what}</p>
                <p className="ticket-why">{item.note}</p>
                <a href={item.href} className="ticket-link" target="_blank" rel="noreferrer">
                  Official page
                </a>
              </div>
            </li>
          ))}
        </ul>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Grant fit", item: `${SITE}/` },
                { "@type": "ListItem", position: 2, name: "Directory", item: `${SITE}/fits` },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: group.title,
                  item: `${SITE}/fits/${group.slug}`,
                },
              ],
            }),
          }}
        />
        <p className="sheet-foot">
          <Link to="/">Check a username</Link>
          <Link to="/fits">All shelves</Link>
        </p>
      </div>
    </Shell>
  );
}
