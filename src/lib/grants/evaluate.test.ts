import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeUsername } from "./username.ts";
import { evaluate, isOsi, isPermissive, rankRepos } from "./evaluate.ts";
import type { Facts, RepoFact } from "./types.ts";

function repo(over: Partial<RepoFact> = {}): RepoFact {
  return {
    name: "tool",
    url: "https://github.com/ada/tool",
    description: null,
    stars: 0,
    forks: 0,
    license: "MIT",
    pushedAt: "2026-12-01T00:00:00Z",
    size: 1000,
    archived: false,
    ...over,
  };
}

function facts(over: Partial<Facts> = {}): Facts {
  return {
    login: "ada",
    name: "Ada",
    bio: null,
    location: null,
    htmlUrl: "https://github.com/ada",
    avatarUrl: "https://example.com/a.png",
    createdAt: "2020-01-01T00:00:00Z",
    accountYears: 1,
    followers: 1,
    ownCount: 0,
    forkCount: 0,
    listedRepos: 0,
    truncated: false,
    maxStars: 0,
    osiRepos: [],
    permissiveRepos: [],
    recentActivity: false,
    externalMerged12: 0,
    externalPrs: [],
    searchFailed: false,
    maxOutsideContributors: 0,
    ...over,
  };
}

function byId(loginFacts: Facts, id: string) {
  const found = evaluate(loginFacts).find((item) => item.id === id);
  assert.ok(found, id);
  return found;
}

describe("username", () => {
  it("accepts a login, an @mention, and a profile link", () => {
    assert.equal(normalizeUsername("  @MedLabib "), "MedLabib");
    assert.equal(normalizeUsername("https://github.com/medlabib/"), "medlabib");
    assert.equal(normalizeUsername("https://github.com/medlabib/grant-fit"), "medlabib");
    assert.equal(normalizeUsername("github.com/medlabib"), "medlabib");
    assert.equal(normalizeUsername("not a user"), "not a user");
  });
});

describe("repo ranking", () => {
  const now = Date.parse("2026-12-24T00:00:00Z");

  it("prefers the recent repo when stars are tied", () => {
    const ranked = rankRepos(
      [
        repo({ name: "old-theme", pushedAt: "2020-01-01T00:00:00Z", size: 9000 }),
        repo({ name: "tool", pushedAt: "2026-12-01T00:00:00Z", size: 10 }),
      ],
      now,
    );
    assert.equal(ranked[0]?.name, "tool");
  });

  it("keeps a starred repo ahead of a fresh unstarred one", () => {
    const ranked = rankRepos(
      [
        repo({ name: "scratch", stars: 0, pushedAt: "2026-12-01T00:00:00Z" }),
        repo({ name: "lib", stars: 40, pushedAt: "2020-01-01T00:00:00Z" }),
      ],
      now,
    );
    assert.equal(ranked[0]?.name, "lib");
  });
});

describe("licenses", () => {
  it("accepts OSI and permissive ids only", () => {
    assert.equal(isOsi("MIT"), true);
    assert.equal(isOsi("NOASSERTION"), false);
    assert.equal(isOsi(null), false);
    assert.equal(isPermissive("AGPL-3.0"), false);
    assert.equal(isPermissive("Apache-2.0"), true);
  });
});

describe("evaluate", () => {
  it("rejects a new empty account", () => {
    const report = facts();
    assert.equal(byId(report, "exa").verdict, "unlikely");
    assert.equal(byId(report, "kilo").verdict, "unlikely");
    assert.equal(byId(report, "claude").verdict, "unlikely");
    assert.equal(byId(report, "coderabbit").verdict, "unlikely");
    assert.equal(byId(report, "copilot-free").verdict, "ready");
    assert.equal(byId(report, "actions").verdict, "unlikely");
    assert.equal(byId(report, "jetbrains").verdict, "unlikely");
    assert.equal(byId(report, "1password").verdict, "unlikely");
  });

  it("treats a maintained MIT repo as meeting Exa and Kilo", () => {
    const project = repo();
    const report = facts({
      accountYears: 3,
      recentActivity: true,
      ownCount: 1,
      osiRepos: [project],
      permissiveRepos: [project],
    });
    assert.equal(byId(report, "exa").verdict, "likely");
    assert.equal(byId(report, "kilo").verdict, "likely");
    assert.equal(byId(report, "jetbrains").verdict, "possible");
    assert.equal(byId(report, "1password").verdict, "possible");
    assert.equal(byId(report, "sentry").verdict, "possible");
    assert.equal(byId(report, "browserstack").verdict, "possible");
    assert.equal(byId(report, "actions").verdict, "ready");
    assert.match(byId(report, "exa").why, /tool/);
  });

  it("treats 5000 stars as Copilot Pro and still misses Claude", () => {
    const project = repo({ stars: 5000 });
    const report = facts({
      accountYears: 3,
      recentActivity: true,
      ownCount: 1,
      maxStars: 5000,
      externalMerged12: 10,
      maxOutsideContributors: 1,
      osiRepos: [project],
      permissiveRepos: [project],
    });
    assert.equal(byId(report, "copilot").verdict, "likely");
    assert.equal(byId(report, "claude").verdict, "possible");
  });

  it("marks Claude likely when a published route is visible", () => {
    const project = repo();
    const report = facts({
      accountYears: 3,
      recentActivity: true,
      ownCount: 1,
      externalMerged12: 100,
      maxOutsideContributors: 2,
      osiRepos: [project],
      permissiveRepos: [project],
    });
    assert.equal(byId(report, "claude").verdict, "likely");
  });

  it("does not call a missing pull-request count a miss", () => {
    const bar = byId(facts({ searchFailed: true, externalMerged12: null }), "claude").bars.find(
      (item) => item.label === "Merged pull requests to other repos",
    );
    assert.equal(bar?.status, "unknown");
  });

  it("does not call a short contributor sample a miss when a request failed", () => {
    const bar = byId(
      facts({ maxOutsideContributors: 2, contributorsPartial: true, osiRepos: [repo()] }),
      "claude",
    ).bars.find((item) => item.label === "Outside contributors");
    assert.equal(bar?.status, "unknown");
  });
});
