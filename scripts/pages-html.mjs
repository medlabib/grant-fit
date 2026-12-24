import { readFileSync, writeFileSync } from "node:fs";

const shellPath = ".vercel/output/static/_shell.html";
let html = readFileSync(shellPath, "utf8");
html = html.replace(
  /<script src="https:\/\/grok\.com\/grok-app-builder\/extensions\.js"[^>]*><\/script>/g,
  "",
);
html = html.replaceAll('href="/__grok/', 'href="/grant-fit/__grok/');
writeFileSync(".vercel/output/static/index.html", html);
writeFileSync(".vercel/output/static/404.html", html);
