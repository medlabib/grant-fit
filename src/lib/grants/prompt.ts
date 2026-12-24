import type { ProgramResult, Report } from "./types";

const VERDICT_LABEL: Record<ProgramResult["verdict"], string> = {
  likely: "Meets the published bar",
  possible: "Possible, do not assume a yes",
  unlikely: "Unlikely",
  ready: "Use now, no application",
};

function section(title: string, items: ProgramResult[]): string {
  if (items.length === 0) return "";
  const body = items
    .map((item) => {
      const bars = item.bars
        .map((b) => `  - ${b.label}: ${b.yours} (needs: ${b.needs})`)
        .join("\n");
      return `- ${item.name} (${item.provider}) — ${VERDICT_LABEL[item.verdict]}\n  What: ${item.what}\n  Why: ${item.why}\n  Link: ${item.applyUrl}\n${bars}`;
    })
    .join("\n");
  return `${title}\n${body}\n`;
}

export function buildAgentPrompt(report: Report): string {
  const { facts } = report;
  const best = facts.osiRepos[0] ?? facts.permissiveRepos[0];
  const prLines =
    facts.externalPrs.length === 0
      ? "  None loaded."
      : facts.externalPrs
          .slice(0, 6)
          .map((pr) => `  - ${pr.closedAt.slice(0, 10)} ${pr.repo}: ${pr.title} (${pr.url})`)
          .join("\n");

  const submit = report.programs.filter((p) => p.verdict === "likely" || p.verdict === "possible");
  const skip = report.programs.filter((p) => p.verdict === "unlikely");
  const use = report.programs.filter((p) => p.verdict === "ready");

  return `Set up a task to track open-source AI grant applications for GitHub @${facts.login}. Do not invent stars, downloads, dependents, or roles. Use only the facts below. Checked ${report.checkedAt.slice(0, 10)}.

This check is from Grant fit.
- Site: https://medlabib.github.io/grant-fit/
- Directory: https://medlabib.github.io/grant-fit/fits
- Source: https://github.com/medlabib/grant-fit
The rules on that site are updated daily with Grok. Open each official link before you draft. If this prompt and the site disagree, trust the site.

Facts
- Profile: ${facts.htmlUrl}
- Name: ${facts.name ?? "not set"}
- Account created: ${facts.createdAt.slice(0, 10)} (${facts.accountYears.toFixed(1)} years)
- Owned public repos: ${facts.ownCount}. Forks: ${facts.forkCount}. Followers: ${facts.followers}
- Highest stars on a repo they own: ${facts.maxStars}
- OSI-licensed repos they own: ${facts.osiRepos.map((r) => `${r.name} (${r.license}, ${r.stars} stars)`).join("; ") || "none"}
- Best repo to cite: ${best ? `${best.name} ${best.url}` : "none"}
- Merged pull requests into other people's repos, last 12 months: ${facts.externalMerged12 ?? "could not load"}
- Recent public activity in 90 days: ${facts.recentActivity ? "yes" : "no"}
- Sample of merged external pull requests:
${prLines}

Rules for the task
- Create a checklist with status "not started" for every item under Submit.
- Draft the application answers from these facts only. If a number is missing, write "not verified" instead of guessing.
- Lead with the best repo above. Do not lead with drive-by pull requests.
- After I tell you a form was sent, mark that item submitted.
- The site is updated daily with Grok. Rerun this username there before sending a form that has been sitting.

${section("Submit", submit)}
${section("Do not spend time on", skip)}
${section("Use now", use)}
Today, do the Submit items marked "Meets the published bar" first.`;
}
