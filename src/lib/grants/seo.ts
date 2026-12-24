import { CATALOG } from "./catalog.ts";

export const SITE = "https://medlabib.github.io/grant-fit";

export const HOME_TITLE = "Free AI plans for a GitHub username | Grant fit";

export const HOME_DESCRIPTION =
  "Check a GitHub username against free AI and open-source developer plans. Likely, possible, unlikely, or ready, with the numbers. Updated daily with Grok.";

export const DIRECTORY_TITLE = "Free AI plans for developers | Grant fit";

export const DIRECTORY_DESCRIPTION =
  "A directory of free AI seats, review tools, project credits, and plans any developer can use. The GitHub check scores only what a public profile can prove. Updated daily with Grok.";

export const KEYWORDS = [
  "Grant fit",
  "free AI for open source",
  "GitHub username",
  "open source grants",
  "Claude for Open Source",
  "Codex for Open Source",
  "GitHub Copilot Pro",
  "Exa",
  "Kilo",
  "Qoder",
  "JetBrains for Open Source",
  "developer free tiers",
  "updated daily with Grok",
].join(", ");

export type StaticPage = {
  path: string;
  title: string;
  description: string;
};

export const STATIC_PAGES: StaticPage[] = [
  { path: "/", title: HOME_TITLE, description: HOME_DESCRIPTION },
  { path: "/fits", title: DIRECTORY_TITLE, description: DIRECTORY_DESCRIPTION },
  ...CATALOG.map((group) => ({
    path: `/fits/${group.slug}`,
    title: `${group.title} | Grant fit`,
    description: `${group.lede} Updated daily with Grok.`,
  })),
];

export function canonicalUrl(path: string): string {
  if (path === "/") return `${SITE}/`;
  return `${SITE}${path}`;
}

export function pageMeta(title: string, description: string, path: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "keywords", content: KEYWORDS },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "author", content: "Mohamed labib labiadh" },
    ],
    links: [
      { rel: "canonical", href: canonicalUrl(path) },
      { rel: "alternate", hrefLang: "en", href: canonicalUrl(path) },
      { rel: "alternate", hrefLang: "x-default", href: canonicalUrl(path) },
    ],
  };
}
