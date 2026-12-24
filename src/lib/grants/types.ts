export type Verdict = "likely" | "possible" | "unlikely" | "ready";

export type BarStatus = "met" | "miss" | "unknown";

export type Bar = {
  label: string;
  status: BarStatus;
  needs: string;
  yours: string;
};

export type RepoFact = {
  name: string;
  url: string;
  description: string | null;
  stars: number;
  forks: number;
  license: string | null;
  pushedAt: string;
  size: number;
  archived: boolean;
};

export type PullFact = {
  title: string;
  url: string;
  closedAt: string;
  repo: string;
};

export type Facts = {
  login: string;
  name: string | null;
  bio: string | null;
  location: string | null;
  htmlUrl: string;
  avatarUrl: string;
  createdAt: string;
  accountYears: number;
  followers: number;
  ownCount: number;
  forkCount: number;
  listedRepos: number;
  truncated: boolean;
  maxStars: number;
  osiRepos: RepoFact[];
  permissiveRepos: RepoFact[];
  recentActivity: boolean;
  externalMerged12: number | null;
  externalPrs: PullFact[];
  searchFailed: boolean;
  /** A contributor request failed, so the count can be low. */
  contributorsPartial?: boolean;
  maxOutsideContributors: number | null;
};

export type ProgramResult = {
  id: string;
  name: string;
  provider: string;
  kind: "apply" | "use";
  verdict: Verdict;
  what: string;
  applyUrl: string;
  applyLabel: string;
  why: string;
  bars: Bar[];
};

export type Report = {
  checkedAt: string;
  facts: Facts;
  programs: ProgramResult[];
};
