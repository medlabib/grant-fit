import { evaluate, isOsi, isPermissive, rankRepos } from "./evaluate";
import type { Facts, PullFact, RepoFact, Report } from "./types";
import { normalizeUsername } from "./username";

const USERNAME = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

type GhRepo = {
  name: string;
  full_name: string;
  fork: boolean;
  archived: boolean;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  license: { spdx_id: string | null } | null;
  pushed_at: string | null;
  size: number;
};

type GhUser = {
  login: string;
  type: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  html_url: string;
  avatar_url: string;
  created_at: string;
  followers: number;
  public_repos: number;
};

function headers(): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "grant-fit",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

async function gh<T>(path: string): Promise<{ data: T; res: Response }> {
  const res = await fetch(`https://api.github.com${path}`, { headers: headers() });
  if (res.status === 404) {
    throw new Error("No GitHub user with that username.");
  }
  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get("x-ratelimit-remaining");
    const reset = Number(res.headers.get("x-ratelimit-reset"));
    if (remaining === "0" && Number.isFinite(reset)) {
      const minutes = Math.max(1, Math.ceil((reset * 1000 - Date.now()) / 60000));
      throw new Error(
        `GitHub’s hourly limit for this network is used up. Try again in about ${minutes} minutes.`,
      );
    }
    throw new Error("GitHub rate limit reached. Wait a minute and try again.");
  }
  if (!res.ok) {
    throw new Error(`GitHub returned ${res.status}. Try again.`);
  }
  return { data: (await res.json()) as T, res };
}

function yearsSince(iso: string, now: Date): number {
  const start = new Date(iso).getTime();
  return (now.getTime() - start) / (365.25 * 24 * 60 * 60 * 1000);
}

function withinDays(iso: string | null, now: Date, days: number): boolean {
  if (!iso) return false;
  return now.getTime() - new Date(iso).getTime() <= days * 24 * 60 * 60 * 1000;
}

async function contributorCount(fullName: string): Promise<number | null> {
  const res = await fetch(
    `https://api.github.com/repos/${fullName}/contributors?per_page=1&anon=0`,
    { headers: headers() },
  );
  if (!res.ok) return null;
  const link = res.headers.get("link") ?? "";
  const match = link.match(/[&?]page=(\d+)>;\s*rel="last"/);
  if (match) return Number(match[1]);
  const data = (await res.json()) as unknown[];
  return Array.isArray(data) ? data.length : 0;
}

function toRepo(repo: GhRepo): RepoFact {
  const license = repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION"
    ? repo.license.spdx_id
    : null;
  return {
    name: repo.name,
    url: repo.html_url,
    description: repo.description,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    license,
    pushedAt: repo.pushed_at ?? "",
    size: repo.size,
    archived: repo.archived,
  };
}

export async function loadReport(rawUsername: string): Promise<Report> {
  const username = normalizeUsername(rawUsername);
  if (!USERNAME.test(username)) {
    throw new Error("Enter a GitHub username, or paste a github.com profile link.");
  }
  const now = new Date();
  const { data: user } = await gh<GhUser>(`/users/${username}`);
  if (user.type !== "User") {
    throw new Error("That account is an organization. These grants are for a person.");
  }

  const pages = Math.min(3, Math.max(1, Math.ceil(user.public_repos / 100)));
  const batches = await Promise.all(
    Array.from({ length: pages }, (_, index) =>
      gh<GhRepo[]>(`/users/${user.login}/repos?per_page=100&page=${index + 1}&sort=updated`),
    ),
  );
  const repos = batches.flatMap((batch) => batch.data);

  const own = repos.filter((repo) => !repo.fork);
  const forks = repos.filter((repo) => repo.fork);
  const ownFacts = own.map(toRepo);
  const osiRepos = rankRepos(
    ownFacts.filter((repo) => isOsi(repo.license) && !repo.archived),
    now.getTime(),
  );
  const permissiveRepos = osiRepos.filter((repo) => isPermissive(repo.license));

  const sample = [...own]
    .sort((a, b) => b.stargazers_count - a.stargazers_count || b.size - a.size)
    .slice(0, 3);

  const since = new Date(now);
  since.setFullYear(since.getFullYear() - 1);
  const sinceDay = since.toISOString().slice(0, 10);
  const query = encodeURIComponent(
    `author:${user.login} -user:${user.login} is:pr is:merged merged:>=${sinceDay}`,
  );

  const [contributorCounts, searchOutcome] = await Promise.all([
    Promise.all(sample.map((repo) => contributorCount(repo.full_name))),
    gh<{
      total_count: number;
      items: { title: string; html_url: string; closed_at: string | null; repository_url: string }[];
    }>(`/search/issues?q=${query}&per_page=8&sort=updated`).then(
      ({ data: search }) => ({
        externalMerged12: search.total_count,
        externalPrs: search.items.map((item) => ({
          title: item.title,
          url: item.html_url,
          closedAt: item.closed_at ?? "",
          repo: item.repository_url.replace("https://api.github.com/repos/", ""),
        })),
        searchFailed: false,
      }),
      () => ({
        externalMerged12: null as number | null,
        externalPrs: [] as PullFact[],
        searchFailed: true,
      }),
    ),
  ]);

  const successes = contributorCounts.filter((count): count is number => count != null);
  const contributorsPartial = sample.length > 0 && successes.length !== sample.length;
  const maxOutside =
    sample.length === 0
      ? 0
      : successes.length === 0
        ? null
        : successes.reduce((max, count) => Math.max(max, Math.max(0, count - 1)), 0);

  const recentRepo = ownFacts.some((repo) => withinDays(repo.pushedAt, now, 90));
  const recentPr = searchOutcome.externalPrs.some((pr) => withinDays(pr.closedAt, now, 90));

  const facts: Facts = {
    login: user.login,
    name: user.name,
    bio: user.bio,
    location: user.location,
    htmlUrl: user.html_url,
    avatarUrl: user.avatar_url,
    createdAt: user.created_at,
    accountYears: yearsSince(user.created_at, now),
    followers: user.followers,
    ownCount: own.length,
    forkCount: forks.length,
    listedRepos: repos.length,
    truncated: user.public_repos > repos.length,
    maxStars: ownFacts.reduce((max, repo) => Math.max(max, repo.stars), 0),
    osiRepos,
    permissiveRepos,
    recentActivity: recentRepo || recentPr,
    externalMerged12: searchOutcome.externalMerged12,
    externalPrs: searchOutcome.externalPrs,
    searchFailed: searchOutcome.searchFailed,
    contributorsPartial,
    maxOutsideContributors: maxOutside,
  };

  return {
    checkedAt: now.toISOString(),
    facts,
    programs: evaluate(facts),
  };
}
