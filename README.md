# Grant fit

Put in a GitHub username, or paste a profile link. The page reads the public profile and tells you which free AI plans for open-source work are worth a form.

“Likely” means the published bar shows up on the profile. It does not mean the vendor approved you.

## Programs

The check scores a plan only when the published bar is visible on a public GitHub profile. That set is Claude, Codex and the Codex fund, Copilot Pro, Exa, Kilo, Qoder, Gitar, JetBrains, 1Password, Sentry, BrowserStack, CodeRabbit, Pullfrog, SonarQube Cloud, Copilot Free, and GitHub Actions on a public repository.

The directory lists more, including free tiers and paused programs, and it refuses to invent a verdict for those.

You can copy a prompt for Gemini, Grok, Claude, or ChatGPT. It asks that agent to track the forms. This site does not send them.

## Run it locally

Node 22.

```bash
npm ci
npm run dev
```

Open the URL the dev server prints.

```bash
npm test
```

## What a check can see

The browser calls the public GitHub API with no token. Unauthenticated calls share a limit of about 60 requests an hour on your IP. One check uses a few of those.

It can see account age, repositories you own, licenses, stars, recent pushes, pull requests you wrote that were merged into other people’s repositories in the last 12 months, and a sample of contributors on your most-starred repositories. It cannot see npm or PyPI downloads, dependent repositories, foundation roles, or whether Codex is already in CI. Those stay unknown. If a contributor request fails, that bar stays unknown instead of turning into a zero.

The rules were read on 24 Dec 2026. Vendors change them. If you fix a bar, say where you read it.

## GitHub Pages

A push to `main` runs the Pages workflow and publishes [medlabib.github.io/grant-fit](https://medlabib.github.io/grant-fit/). The first time, open the repository settings and set Pages to deploy from GitHub Actions.

## License

MIT. See [LICENSE](LICENSE).
