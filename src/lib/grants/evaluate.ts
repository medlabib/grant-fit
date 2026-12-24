import type { Bar, Facts, ProgramResult, RepoFact, Verdict } from "./types";

const OSI = new Set([
  "MIT",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "GPL-2.0",
  "GPL-2.0-only",
  "GPL-2.0-or-later",
  "GPL-3.0",
  "GPL-3.0-only",
  "GPL-3.0-or-later",
  "AGPL-3.0",
  "AGPL-3.0-only",
  "AGPL-3.0-or-later",
  "LGPL-2.1",
  "LGPL-2.1-only",
  "LGPL-2.1-or-later",
  "LGPL-3.0",
  "LGPL-3.0-only",
  "LGPL-3.0-or-later",
  "MPL-2.0",
  "Unlicense",
  "0BSD",
  "Zlib",
  "AFL-3.0",
  "Artistic-2.0",
]);

const PERMISSIVE = new Set([
  "MIT",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "0BSD",
  "Unlicense",
  "Zlib",
]);

export function isOsi(license: string | null): boolean {
  return license != null && OSI.has(license);
}

export function isPermissive(license: string | null): boolean {
  return license != null && PERMISSIVE.has(license);
}

function bar(
  label: string,
  status: Bar["status"],
  needs: string,
  yours: string,
): Bar {
  return { label, status, needs, yours };
}

function repoLine(repo: RepoFact | undefined): string {
  if (!repo) return "None";
  const license = repo.license ?? "no license";
  return `${repo.name} · ${repo.stars} stars · ${license}`;
}

export function pushedRecently(iso: string, now = Date.now(), days = 548): boolean {
  if (!iso) return false;
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return false;
  return now - then <= days * 24 * 60 * 60 * 1000;
}

export function rankRepos(repos: RepoFact[], now = Date.now()): RepoFact[] {
  return [...repos].sort((a, b) => {
    if (b.stars !== a.stars) return b.stars - a.stars;
    const recentDelta = Number(pushedRecently(b.pushedAt, now)) - Number(pushedRecently(a.pushedAt, now));
    if (recentDelta !== 0) return recentDelta;
    const licenseDelta = Number(isPermissive(b.license)) - Number(isPermissive(a.license));
    if (licenseDelta !== 0) return licenseDelta;
    return b.size - a.size;
  });
}

function best(repos: RepoFact[]): RepoFact | undefined {
  return rankRepos(repos)[0];
}

function countText(n: number | null, noun: string): string {
  if (n == null) return `${noun} could not be loaded`;
  return `${n} ${noun}`;
}

export function evaluate(facts: Facts): ProgramResult[] {
  const ageOk = facts.accountYears >= 2;
  const active = facts.recentActivity;
  const osi = best(facts.osiRepos.filter((r) => !r.archived && r.size > 0));
  const permissive = best(
    facts.permissiveRepos.filter((r) => !r.archived && r.size > 0),
  );
  const prs = facts.externalMerged12;
  const outside = facts.maxOutsideContributors;
  const hasOwn = facts.ownCount > 0;

  const claudeRoute =
    (prs != null && prs >= 100) || (outside != null && outside >= 20);
  const claudeClose =
    (prs != null && prs >= 40) ||
    facts.maxStars >= 2000 ||
    (outside != null && outside >= 10);

  let claudeVerdict: Verdict = "unlikely";
  if (claudeRoute && ageOk && active && osi) claudeVerdict = "likely";
  else if (claudeRoute || claudeClose) claudeVerdict = "possible";

  const claude: ProgramResult = {
    id: "claude",
    name: "Claude for Open Source",
    provider: "Anthropic",
    kind: "apply",
    verdict: claudeVerdict,
    what: "6 months of Claude Ultra, including Claude Code. Cap of 10,000 people. Overages can still be billed.",
    applyUrl: "https://claude.com/open-source-max",
    applyLabel: "Apply",
    why:
      claudeVerdict === "likely"
        ? `A published route is visible on the profile, and the account is old enough with recent public work. Cite ${repoLine(osi)}. Approval is still discretionary.`
        : claudeVerdict === "possible"
          ? `You are closer than a cold profile, but a published route is not clearly met. Merged pull requests into other repositories in 12 months: ${prs ?? "unknown"} (the route is 100). Outside contributors on your strongest checked repo: ${outside ?? "unknown"} (the route is 20). Stars do not replace those bars. Dependents, downloads, foundation roles, and OpenSSF score are not on the public profile.`
          : `The routes this check can see are missed. Merged pull requests into other repositories in the last 12 months: ${prs ?? "unknown"}, need 100. Outside contributors on a repo you maintain: ${outside ?? "unknown"}, need 20. Highest star count on a repo you own: ${facts.maxStars}. Account age ${ageOk ? "passes" : "fails"} the 2-year rule. Recent public activity ${active ? "passes" : "fails"} the 90-day rule. Dependents, registry downloads, and foundation roles cannot be read from GitHub here, so only apply if you can document one of those yourself.`,
    bars: [
      bar(
        "GitHub account age",
        ageOk ? "met" : "miss",
        "2 years, in good standing",
        `${facts.accountYears.toFixed(1)} years`,
      ),
      bar(
        "Public activity",
        active ? "met" : "miss",
        "In the last 90 days",
        active ? "Yes" : "Nothing recent on owned repos or merged pull requests",
      ),
      bar(
        "OSI-licensed project",
        osi ? "met" : "miss",
        "At least one",
        repoLine(osi),
      ),
      bar(
        "Merged pull requests to other repos",
        facts.searchFailed ? "unknown" : prs != null && prs >= 100 ? "met" : "miss",
        "100 in 12 months",
        facts.searchFailed ? "Search unavailable" : String(prs ?? 0),
      ),
      bar(
        "Outside contributors",
        outside == null || (facts.contributorsPartial && outside < 20)
          ? "unknown"
          : outside >= 20
            ? "met"
            : "miss",
        "20 with merged pull requests in 12 months",
        outside == null
          ? "Not checked"
          : `${outside} on the repos sampled (lifetime contributors, not a 12-month count)${facts.contributorsPartial ? ". A request failed, so this can be low" : ""}`,
      ),
      bar(
        "Downloads, dependents, foundation role, OpenSSF",
        "unknown",
        "500 dependent repos, or 100 packages, or 200k monthly downloads, or a listed committer, or criticality ≥ 0.4",
        "Not on the public profile",
      ),
    ],
  };

  const openaiLikely = facts.maxStars >= 1000 || (prs != null && prs >= 50 && facts.maxStars >= 100);
  const openaiPossible = facts.maxStars >= 150 || (prs != null && prs >= 15);
  const openai: ProgramResult = {
    id: "codex",
    name: "Codex for Open Source",
    provider: "OpenAI",
    kind: "apply",
    verdict: openaiLikely ? "likely" : openaiPossible ? "possible" : "unlikely",
    what: "6 months of ChatGPT Pro with Codex, plus Codex Security only if you have write access and they approve that part separately.",
    applyUrl: "https://developers.openai.com/community/codex-for-oss",
    applyLabel: "Program page",
    why: openaiLikely
      ? `This is aimed at people running widely used public projects. ${facts.maxStars} stars on a repo you own is in the range reviewers treat as widely used. Still an application, not an automatic grant.`
      : openaiPossible
        ? `You can apply and explain, but the program is written for core maintainers of widely used projects. Highest stars on a repo you own: ${facts.maxStars}. Merged external pull requests in 12 months: ${countText(prs, "pull requests")}.`
        : `Nothing on the public profile reads as a widely used project. Highest stars on a repo you own: ${facts.maxStars}. Merged external pull requests in 12 months: ${countText(prs, "pull requests")}. A short form will not change that unless the usage lives somewhere this check cannot see.`,
    bars: [
      bar(
        "Widely used project you maintain",
        openaiLikely ? "met" : openaiPossible ? "unknown" : "miss",
        "Core maintainer of a public project people actually use",
        `${facts.maxStars} max stars · ${facts.ownCount} owned repos`,
      ),
      bar(
        "Recent external pull requests",
        facts.searchFailed ? "unknown" : prs != null && prs > 0 ? "met" : "miss",
        "Evidence you contribute, not a hard number",
        facts.searchFailed ? "Search unavailable" : String(prs ?? 0),
      ),
    ],
  };

  const fund: ProgramResult = {
    id: "codex-fund",
    name: "Codex Open Source Fund",
    provider: "OpenAI",
    kind: "apply",
    verdict: facts.maxStars >= 200 ? "possible" : "unlikely",
    what: "API credits for the project, up to $25,000, from a $1 million fund. This is not a personal chat subscription.",
    applyUrl: "https://openai.com/form/codex-open-source-fund/",
    applyLabel: "Fund form",
    why:
      facts.maxStars >= 200
        ? `Apply only if the project already uses Codex or OpenAI models for pull-request review, releases, or maintainer automation. Stars (${facts.maxStars}) make a review plausible. Credits go to the project.`
        : `The fund pays for projects that already run Codex in maintainer workflows. A ${facts.maxStars}-star repository with no public sign of that workflow is unlikely to receive up to $25,000 in API credits.`,
    bars: [
      bar(
        "Project, not a personal seat",
        hasOwn ? "met" : "miss",
        "A public repository",
        hasOwn ? `${facts.ownCount} owned repos` : "No owned public repos",
      ),
      bar(
        "Codex already in the maintainer workflow",
        "unknown",
        "PR review, release automation, or similar",
        "Cannot see CI or bot config from this check",
      ),
    ],
  };

  const copilotLikely = facts.maxStars >= 1000;
  const copilotPossible = facts.maxStars >= 100;
  const copilot: ProgramResult = {
    id: "copilot",
    name: "GitHub Copilot Pro",
    provider: "GitHub",
    kind: "apply",
    verdict: copilotLikely ? "likely" : copilotPossible ? "possible" : "unlikely",
    what: "Copilot Pro at no cost, rechecked by GitHub every month. There is no essay. Teachers on GitHub Education also qualify.",
    applyUrl: "https://docs.github.com/copilot/how-tos/manage-your-account/get-free-access-to-copilot-pro",
    applyLabel: "How to check",
    why: copilotLikely
      ? `GitHub does not publish the star cutoff. ${facts.maxStars} stars is the range where maintainers usually see the free Pro button. Open Copilot settings and look for “Get access to GitHub Copilot”.`
      : copilotPossible
        ? `GitHub does not publish the cutoff. ${facts.maxStars} stars is enough to make the settings page worth opening, and not enough to assume a yes.`
        : `Maintainers of popular repositories get Pro. ${facts.maxStars} stars on your strongest owned repo is below any cutoff people report. Open Copilot settings once anyway. If the button is not there, it is a no.`,
    bars: [
      bar(
        "Popular repository you maintain",
        copilotLikely ? "met" : copilotPossible ? "unknown" : "miss",
        "Unpublished. This check uses 1,000+ stars as likely and 100+ as worth a look",
        `${facts.maxStars} max stars`,
      ),
    ],
  };

  const qoderNumeric =
    facts.maxStars >= 1000 || (prs != null && prs >= 20) || (outside != null && outside >= 10);
  const qoderWriteIn = ageOk && active && hasOwn && Boolean(osi || permissive);
  const qoder: ProgramResult = {
    id: "qoder",
    name: "Qoder Developer Pass Ultra",
    provider: "Qoder",
    kind: "apply",
    verdict: ageOk && active && qoderNumeric ? "likely" : qoderWriteIn ? "possible" : "unlikely",
    what: "1 month of Ultra with 20,000 credits if you are not already paying. Paying personal accounts get a 20,000-credit pack for 3 months. Not a team seat.",
    applyUrl: "https://qoder.com/activities",
    applyLabel: "Activities",
    why:
      ageOk && active && qoderNumeric
        ? "Account age, recent activity, and one numeric bar this check can see are in range. Review is 5 to 7 business days."
        : qoderWriteIn
          ? `You pass the account rules (GitHub older than 2 years, public work in the last 90 days) and you maintain ${repoLine(osi ?? permissive)}. You miss the published numbers: 1,000 stars, 20 merged external pull requests, 50,000 monthly downloads. Their page says people under those numbers can still write in. That is a possible, not a likely.`
          : `The account rules or the project rules fail. Need a GitHub account at least 2 years old (${facts.accountYears.toFixed(1)} years), public open-source work in the last 90 days (${active ? "yes" : "no"}), and a project you actually maintain.`,
    bars: [
      bar("Account age", ageOk ? "met" : "miss", "2 years", `${facts.accountYears.toFixed(1)} years`),
      bar("Recent public work", active ? "met" : "miss", "Last 90 days", active ? "Yes" : "No"),
      bar(
        "A numeric bar",
        qoderNumeric ? "met" : facts.searchFailed || facts.contributorsPartial ? "unknown" : "miss",
        "1,000 stars, or 20 external merged pull requests, or 10 outside contributors",
        `${facts.maxStars} stars · ${prs ?? "?"} external pull requests · ${outside ?? "?"} outside contributors`,
      ),
    ],
  };

  const exa: ProgramResult = {
    id: "exa",
    name: "Exa for Open Source",
    provider: "Exa",
    kind: "apply",
    verdict: osi ? "likely" : "unlikely",
    what: "Search API credits, described as up to $10,000 a month per project, and cash for some projects. No star minimum. Forks do not count.",
    applyUrl: "https://exa.ai/oss",
    applyLabel: "Apply",
    why: osi
      ? `You meet the published bar: a public repository with an OSI license that is not a fork. Use ${osi.name} (${osi.license}, ${osi.stars} stars). Say how that project would call their search API. A person still reviews it.`
      : hasOwn
        ? "Exa requires a public repository with an OSI-approved license. Forks, archived repos, and repos with no license or a non-OSI license do not qualify. Add MIT or Apache-2.0 to a project you maintain, then apply."
        : "You have no public repository you own. Forks do not qualify.",
    bars: [
      bar(
        "OSI license on a repo you own",
        osi ? "met" : "miss",
        "MIT, Apache-2.0, GPL, AGPL, BSD, or another OSI license",
        repoLine(osi),
      ),
      bar("Star minimum", "met", "None", "Not required"),
    ],
  };

  const kilo: ProgramResult = {
    id: "kilo",
    name: "Kilo open-source sponsorship",
    provider: "Kilo",
    kind: "apply",
    verdict: permissive ? "likely" : osi ? "possible" : "unlikely",
    what: "Up to 25 Enterprise seats and up to $200 a month in credits, plus reviews on public pull requests. They set the tier.",
    applyUrl: "https://kilo.ai/oss",
    applyLabel: "Apply",
    why: permissive
      ? `Public repository and a permissive license, which matches “MIT or equivalent”. Cite ${permissive.name} (${permissive.license}). Expect a small tier if the project is new. The published bar does not require stars.`
      : osi
        ? `${osi.name} is OSI (${osi.license}) but not the permissive license they name. Apply and point at it. Treat a yes as possible, not expected.`
        : "Need a public repository under MIT, Apache-2.0, BSD, or a similar permissive license.",
    bars: [
      bar(
        "Permissive license",
        permissive ? "met" : "miss",
        "MIT or equivalent",
        repoLine(permissive ?? osi),
      ),
    ],
  };

  const gitar: ProgramResult = {
    id: "gitar",
    name: "Gitar code review",
    provider: "Gitar",
    kind: "apply",
    verdict: osi ? "possible" : "unlikely",
    what: "Pro-level pull-request review, summaries, and CI-failure fixes for an open-source project.",
    applyUrl: "https://gitar.ai",
    applyLabel: "Pricing page",
    why: osi
      ? `They ask OSI-licensed public repositories to apply from the pricing page. ${osi.name} qualifies you to send the form. Acceptance is not published as automatic, so this stays possible.`
      : "Need a public repository with an OSI license.",
    bars: [
      bar("OSI public repository", osi ? "met" : "miss", "Required", repoLine(osi)),
    ],
  };

  const ready = (id: string, name: string, provider: string, what: string, url: string, label: string, why: string, ok: boolean): ProgramResult => ({
    id,
    name,
    provider,
    kind: "use",
    verdict: ok ? "ready" : "unlikely",
    what,
    applyUrl: url,
    applyLabel: label,
    why,
    bars: [
      bar(
        "A public repository",
        ok ? "met" : "miss",
        "Something public to install it on",
        hasOwn ? `${facts.ownCount} owned` : "None owned",
      ),
    ],
  });

  const useNow: ProgramResult[] = [
    ready(
      "coderabbit",
      "CodeRabbit",
      "CodeRabbit",
      "AI review on public repositories, no card. Repos under about 10 stars often need a manual @coderabbitai review. Hourly review caps depend on stars.",
      "https://coderabbit.ai",
      "Install",
      hasOwn
        ? "No application. Install the GitHub App on a public repository you own."
        : "You need a public repository to install it on.",
      hasOwn,
    ),
    {
      id: "pullfrog",
      name: "Pullfrog",
      provider: "Pullfrog",
      kind: "use",
      verdict: "ready",
      what: "Free for personal accounts and public repositories. You bring the model key, or a Claude, Codex, or Grok plan you already pay for.",
      applyUrl: "https://pullfrog.com",
      applyLabel: "Install",
      why: "No application for the app itself. Their offer to pay the model cost is only for high-impact projects.",
      bars: [bar("Personal GitHub account", "met", "Any person", facts.login)],
    },
    ready(
      "sonar",
      "SonarQube Cloud",
      "SonarSource",
      "Continuous quality and security analysis on public repositories. Mostly static analysis, not a coding agent.",
      "https://sonarcloud.io",
      "Import a repo",
      hasOwn
        ? "Sign up and import a public repository. No separate open-source application."
        : "You need a public repository to import.",
      hasOwn,
    ),
    ready(
      "actions",
      "GitHub Actions",
      "GitHub",
      "Standard GitHub-hosted runners in public repositories stay free and do not spend the private-minute quota.",
      "https://docs.github.com/en/billing/concepts/product-billing/github-actions",
      "Billing note",
      hasOwn
        ? "You own a public repository. Standard hosted runners there do not reduce included compute."
        : "You need a public repository. Private minutes are a separate quota.",
      hasOwn,
    ),
    {
      id: "copilot-free",
      name: "GitHub Copilot Free",
      provider: "GitHub",
      kind: "use",
      verdict: "ready",
      what: "A small monthly allowance of completions, chat, and agent use. This is not Copilot Pro.",
      applyUrl: "https://github.com/settings/copilot",
      applyLabel: "Copilot settings",
      why: "Anyone can turn this on. It does not depend on open-source work.",
      bars: [bar("Eligibility", "met", "An individual GitHub account", facts.login)],
    },
  ];

  const jetbrains: ProgramResult = {
    id: "jetbrains",
    name: "JetBrains for Open Source",
    provider: "JetBrains",
    kind: "apply",
    verdict: osi ? "possible" : "unlikely",
    what: "A free All Products Pack for someone who leads a non-commercial open-source project.",
    applyUrl: "https://www.jetbrains.com/community/opensource/",
    applyLabel: "Apply",
    why: osi
      ? `${osi.name} is an OSI-licensed public repository, which is the part this check can see. JetBrains still decides. Non-commercial use is not on the public profile.`
      : "Need a public repository with an OSI license. They also require the project to be non-commercial, which this check cannot see.",
    bars: [bar("OSI public repository", osi ? "met" : "miss", "A project you lead", repoLine(osi))],
  };

  const password: ProgramResult = {
    id: "1password",
    name: "1Password for Open Source",
    provider: "1Password",
    kind: "apply",
    verdict: permissive ? "possible" : "unlikely",
    what: "A free Teams account for a permissively licensed project that is active, at least 30 days old, and not a commercial product.",
    applyUrl: "https://github.com/1Password/for-open-source",
    applyLabel: "Read the rules",
    why: permissive
      ? `${permissive.name} has a permissive license. Project age and commercial use are not visible here, so this stays possible.`
      : "They ask for a permissive license such as MIT, Apache, or BSD.",
    bars: [
      bar(
        "Permissive license",
        permissive ? "met" : "miss",
        "MIT, Apache, BSD, or similar",
        repoLine(permissive ?? osi),
      ),
      bar("Age and commercial use", "unknown", "At least 30 days, and not a commercial product", "Not on the public profile"),
    ],
  };

  const sentry: ProgramResult = {
    id: "sentry",
    name: "Sentry for Open Source",
    provider: "Sentry",
    kind: "apply",
    verdict: osi ? "possible" : "unlikely",
    what: "A large monthly quota, including their AI debugger, for a project under a friendly open-source license.",
    applyUrl: "https://sentry.io/for/open-source/",
    applyLabel: "Apply",
    why: osi
      ? `${osi.name} matches the license this check can see. Sentry still approves the sponsorship.`
      : "Need a public repository with an OSI license.",
    bars: [bar("OSI public repository", osi ? "met" : "miss", "A friendly open-source license", repoLine(osi))],
  };

  const browserstack: ProgramResult = {
    id: "browserstack",
    name: "BrowserStack for Open Source",
    provider: "BrowserStack",
    kind: "apply",
    verdict: osi ? "possible" : "unlikely",
    what: "Live, Automate, and Percy for an open-source project. Their page does not publish a star cutoff.",
    applyUrl: "https://www.browserstack.com/open-source",
    applyLabel: "Apply",
    why: osi
      ? `${osi.name} is public and OSI-licensed. BrowserStack decides. This check will not invent a popularity bar.`
      : "Need a public repository with an OSI license.",
    bars: [bar("OSI public repository", osi ? "met" : "miss", "An open-source project", repoLine(osi))],
  };

  return [exa, kilo, qoder, gitar, claude, openai, fund, copilot, jetbrains, password, sentry, browserstack, ...useNow];
}
