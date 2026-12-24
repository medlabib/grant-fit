import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { KEYWORDS, SITE, STATIC_PAGES } from "../src/lib/grants/seo.ts";

const shellPath = ".vercel/output/static/_shell.html";
const shell = readFileSync(shellPath, "utf8").replace(
  /<script src="https:\/\/grok\.com\/grok-app-builder\/extensions\.js"[^>]*><\/script>/g,
  "",
).replaceAll('href="/__grok/', 'href="/grant-fit/__grok/');

function esc(value) {
  return value
    .replaceAll("&", "&" + "amp;")
    .replaceAll("<", "&" + "lt;")
    .replaceAll(">", "&" + "gt;")
    .replaceAll('"', "&" + "quot;");
}

function upsertMeta(html, attr, key, content) {
  const tag = `<meta ${attr}="${esc(key)}" content="${esc(content)}">`;
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*\\/?>`);
  if (re.test(html)) return html.replace(re, tag);
  return html.replace("</head>", `    ${tag}\n</head>`);
}

function upsertLink(html, rel, href) {
  const tag = `<link rel="${rel}" href="${esc(href)}">`;
  const re = new RegExp(`<link rel="${rel}" href="[^"]*"\\s*\\/?>`);
  if (re.test(html)) return html.replace(re, tag);
  return html.replace("</head>", `    ${tag}\n</head>`);
}

function pageHtml(page) {
  const url = page.path === "/" ? `${SITE}/` : `${SITE}${page.path}`;
  let html = shell.replace(/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`);
  html = upsertMeta(html, "name", "description", page.description);
  html = upsertMeta(html, "name", "keywords", KEYWORDS);
  html = upsertMeta(html, "name", "robots", "index, follow, max-image-preview:large");
  html = upsertMeta(html, "name", "author", "Mohamed labib labiadh");
  html = upsertLink(html, "canonical", url);
  for (const lang of ["en", "x-default"]) {
    html = html.replace(
      new RegExp(`<link rel="alternate" hrefLang="${lang}" href="[^"]*"\\s*\\/?>`),
      `<link rel="alternate" hrefLang="${lang}" href="${esc(url)}">`,
    );
  }
  html = upsertMeta(html, "property", "og:title", page.title);
  html = upsertMeta(html, "property", "og:description", page.description);
  html = upsertMeta(html, "property", "og:type", "website");
  html = upsertMeta(html, "property", "og:url", url);
  html = upsertMeta(html, "property", "og:site_name", "Grant fit");
  html = upsertMeta(html, "property", "og:locale", "en_US");
  html = upsertMeta(html, "property", "og:image", `${SITE}/og.jpg`);
  html = upsertMeta(html, "property", "og:image:width", "1200");
  html = upsertMeta(html, "property", "og:image:height", "630");
  html = upsertMeta(html, "property", "og:image:alt", "Grant fit. Free AI plans for a GitHub username. Updated daily with Grok.");
  html = upsertMeta(html, "name", "twitter:card", "summary_large_image");
  html = upsertMeta(html, "name", "twitter:title", page.title);
  html = upsertMeta(html, "name", "twitter:description", page.description);
  html = upsertMeta(html, "name", "twitter:image", `${SITE}/og.jpg`);
  return html;
}

for (const page of STATIC_PAGES) {
  const file = page.path === "/" ? ".vercel/output/static/index.html" : `.vercel/output/static${page.path}/index.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, pageHtml(page));
}

const home = STATIC_PAGES[0];
writeFileSync(".vercel/output/static/404.html", pageHtml(home));

const day = new Date().toISOString().slice(0, 10);
const sitemap = readFileSync(".vercel/output/static/sitemap.xml", "utf8").replaceAll(
  "<changefreq>daily</changefreq>",
  `<lastmod>${day}</lastmod>\n    <changefreq>daily</changefreq>`,
);
writeFileSync(".vercel/output/static/sitemap.xml", sitemap);
