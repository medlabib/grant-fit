export function normalizeUsername(raw: string): string {
  let value = raw.trim().replace(/^@+/, "");
  const prefixed =
    value.startsWith("github.com/") || value.startsWith("www.github.com/")
      ? `https://${value}`
      : value;
  if (prefixed.startsWith("http://") || prefixed.startsWith("https://")) {
    try {
      const url = new URL(prefixed);
      const host = url.hostname.toLowerCase();
      if (host === "github.com" || host === "www.github.com") {
        value = url.pathname.split("/").filter(Boolean)[0] ?? "";
      }
    } catch {
      return value;
    }
  }
  return value.replace(/\.git$/i, "");
}
