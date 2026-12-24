import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { CATALOG } from "@/lib/grants/catalog";
import { HOME_DESCRIPTION, KEYWORDS, SITE } from "@/lib/grants/seo";
import appCss from "../styles.css?url";

const base = import.meta.env.BASE_URL;
const pages = base !== "/";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      name: "Grant fit",
      url: `${SITE}/`,
      inLanguage: "en",
      description: HOME_DESCRIPTION,
      publisher: {
        "@type": "Person",
        name: "Mohamed labib labiadh",
        url: "https://github.com/medlabib",
      },
    },
    {
      "@type": "WebApplication",
      name: "Grant fit",
      url: `${SITE}/`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      description: HOME_DESCRIPTION,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      creator: {
        "@type": "Person",
        name: "Mohamed labib labiadh",
        url: "https://github.com/medlabib",
      },
    },
    {
      "@type": "ItemList",
      name: "Free plans for developers",
      itemListElement: CATALOG.map((group, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: group.title,
        url: `${SITE}/fits/${group.slug}`,
      })),
    },
  ],
};

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "keywords", content: KEYWORDS },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "author", content: "Mohamed labib labiadh" },
      { name: "theme-color", content: "#14110e" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "icon", type: "image/svg+xml", href: `${base}favicon.svg` },
      { rel: "stylesheet", href: appCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,560;0,9..144,640;1,9..144,560&family=Outfit:wght@400;500;600&display=swap",
      },
      ...(pages
        ? []
        : [
            { rel: "manifest", href: "/__grok/manifest.webmanifest" },
            { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
          ]),
    ],
  }),
  component: () => (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
        <noscript>
          <p>
            Grant fit checks a GitHub username against free AI and open-source plans. Updated daily with Grok. A fit
            is not an approval.
          </p>
          <ul>
            <li>
              <a href={`${SITE}/`}>Check a username</a>
            </li>
            <li>
              <a href={`${SITE}/fits`}>Directory of free plans</a>
            </li>
            {CATALOG.map((group) => (
              <li key={group.slug}>
                <a href={`${SITE}/fits/${group.slug}`}>{group.title}</a>
              </li>
            ))}
            <li>
              <a href="https://github.com/medlabib/grant-fit">Source on GitHub</a>
            </li>
          </ul>
        </noscript>
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
