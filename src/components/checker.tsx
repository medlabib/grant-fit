import { useEffect, useRef, useState, type FormEvent } from "react";
import { loadReport } from "@/lib/grants/check";
import { buildAgentPrompt } from "@/lib/grants/prompt";
import type { Bar, ProgramResult, Report, Verdict } from "@/lib/grants/types";

const GROUPS: { verdict: Verdict; title: string; hint: string }[] = [
  {
    verdict: "likely",
    title: "Meets the published bar",
    hint: "Send these first. A person still reviews them.",
  },
  {
    verdict: "possible",
    title: "Possible",
    hint: "Send the form only if you can add proof this check cannot see.",
  },
  {
    verdict: "ready",
    title: "Use now",
    hint: "No application. Install or turn on.",
  },
  {
    verdict: "unlikely",
    title: "Unlikely",
    hint: "The public profile misses the bar.",
  },
];

const OFFERS: [string, string][] = [
  ["Claude for Open Source", "6 months of Ultra, if a published maintainer route is visible"],
  ["Codex for Open Source", "6 months of ChatGPT Pro, for a widely used project"],
  ["Codex Open Source Fund", "API credits for the project, not a personal seat"],
  ["GitHub Copilot Pro", "Ongoing, if GitHub already treats the repo as popular. The cutoff is not published"],
  ["Exa", "No star minimum. An OSI license is required"],
  ["Kilo", "A permissive license. They set the tier"],
  ["Qoder", "1 month of Ultra, with a write-in if you miss the numbers"],
  ["Gitar", "PR review for an OSI repository. Acceptance is not automatic"],
  ["CodeRabbit", "AI review on a public repository. No form"],
  ["Pullfrog", "Free for a personal account. You bring the model"],
  ["SonarQube Cloud", "Analysis on a public repository. No form"],
  ["Copilot Free", "A small allowance for any individual account"],
];

const VERDICT_CLASS: Record<Verdict, string> = {
  likely: "bg-ok-bg text-ok",
  possible: "bg-mid-bg text-mid",
  unlikely: "bg-no-bg text-no",
  ready: "bg-info-bg text-info",
};

const EDGE: Record<Verdict, string> = {
  likely: "border-ok",
  possible: "border-mid",
  unlikely: "border-no",
  ready: "border-info",
};

const STATUS_MARK: Record<Bar["status"], string> = {
  met: "Met",
  miss: "Miss",
  unknown: "Unknown",
};

const AGENTS = [
  { id: "gemini", label: "Gemini", href: "https://gemini.google.com/app" },
  { id: "grok", label: "Grok", href: "https://grok.com/" },
  { id: "claude", label: "Claude", href: "https://claude.ai/new" },
  { id: "codex", label: "Codex", href: "https://chatgpt.com/" },
] as const;

const COUNT = new Intl.NumberFormat("en-US");
const CHECKED = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function countLine(count: number, singular: string, plural: string): string | null {
  if (count === 0) return null;
  return `${COUNT.format(count)} ${count === 1 ? singular : plural}`;
}

function answerLine(report: Report): string {
  const count = (verdict: Verdict) => report.programs.filter((item) => item.verdict === verdict).length;
  const parts = [
    countLine(count("likely"), "meets the published bar", "meet the published bar"),
    countLine(count("possible"), "is possible", "are possible"),
    countLine(count("ready"), "needs no form", "need no form"),
    countLine(count("unlikely"), "is unlikely", "are unlikely"),
  ].filter((part): part is string => part != null);
  return `${parts.join(". ")}.`;
}

function Pill({ verdict }: { verdict: Verdict }) {
  const label =
    verdict === "likely"
      ? "Likely"
      : verdict === "possible"
        ? "Possible"
        : verdict === "ready"
          ? "Ready"
          : "Unlikely";
  return (
    <span className={`inline-flex items-center px-2 py-1 text-sm font-medium ${VERDICT_CLASS[verdict]}`}>
      {label}
    </span>
  );
}

function ProgramCard({ program }: { program: ProgramResult }) {
  const open = program.verdict === "likely" || program.verdict === "possible";
  return (
    <article className={`border-l-4 bg-surface px-4 py-4 ${EDGE[program.verdict]}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-xl font-medium text-fg">{program.name}</h3>
        <Pill verdict={program.verdict} />
      </div>
      <p className="mt-1 text-sm text-muted">{program.provider}</p>
      <p className="mt-3 text-fg">{program.what}</p>
      <p className="mt-2 text-muted">{program.why}</p>
      <details className="mt-3" open={open}>
        <summary className="text-sm font-medium text-fg">How this was scored</summary>
        <ul className="mt-2">
          {program.bars.map((item) => (
            <li key={item.label} className="border-t border-line py-2 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium text-fg">{item.label}</p>
                <p className="w-16 shrink-0 text-right font-medium text-fg">{STATUS_MARK[item.status]}</p>
              </div>
              <p className="text-muted">{item.yours}</p>
              <p className="text-subtle">Needs {item.needs}</p>
            </li>
          ))}
        </ul>
      </details>
      <a
        href={program.applyUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg"
      >
        {program.applyLabel}
      </a>
    </article>
  );
}

function AgentHandoff({ report }: { report: Report }) {
  const prompt = buildAgentPrompt(report);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");

  async function handOff(href: string) {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setNote("Prompt copied. Paste it if the chat opens empty.");
    } catch {
      setNote("Copy failed. Select the prompt below.");
    }
    const url = new URL(href);
    if (prompt.length < 1500) url.searchParams.set("q", prompt);
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  }

  async function copyOnly() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setNote("Prompt copied.");
    } catch {
      setNote("Copy failed. Select the prompt below.");
    }
  }

  return (
    <section className="bg-surface px-4 py-4">
      <h2 className="text-2xl font-medium">Hand this to your agent</h2>
      <p className="mt-2 max-w-2xl text-muted">
        The prompt asks your agent to keep a checklist and draft only the forms these numbers support. It does not send anything.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={copyOnly}
          className="inline-flex min-h-11 items-center justify-center bg-band px-4 text-sm font-medium text-band-fg hover:bg-band-hover"
        >
          {copied ? "Copied" : "Copy prompt"}
        </button>
        {AGENTS.map((agent) => (
          <button
            key={agent.id}
            type="button"
            onClick={() => handOff(agent.href)}
            className="inline-flex min-h-11 items-center justify-center border border-line-strong bg-surface px-4 text-sm font-medium text-fg hover:bg-inset"
          >
            {agent.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted" aria-live="polite">
        {note}
      </p>
      <textarea
        readOnly
        value={prompt}
        rows={8}
        className="mt-4 w-full resize-y border border-line bg-inset p-3 font-mono text-xs leading-normal text-fg"
        aria-label="Agent prompt"
      />
    </section>
  );
}

const assetBase = import.meta.env.BASE_URL;

export function Checker() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const answerRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!report) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    answerRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    answerRef.current?.focus();
  }, [report]);

  useEffect(() => {
    if (!error) return;
    errorRef.current?.focus();
  }, [error]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("username") ?? "");
    setPending(true);
    setError("");
    try {
      const next = await loadReport(value);
      setReport(next);
      if (inputRef.current) inputRef.current.value = next.facts.login;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check that username.");
    } finally {
      setPending(false);
    }
  }

  const facts = report?.facts;
  const cite = facts?.osiRepos[0];

  return (
    <>
      <a
        href="#result"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to result
      </a>
      <header className="bg-band text-band-fg">
        <div className="inset-safe mx-auto w-full max-w-3xl py-8 sm:py-12">
          <h1>
            <img
              src={`${assetBase}logo-on-dark.svg`}
              alt="Grant fit"
              width={254}
              height={64}
              className="h-16 w-auto sm:h-20"
            />
          </h1>
          <p className="mt-4 max-w-xl text-xl text-band-fg">Which free AI plans a GitHub account can get.</p>
          <form onSubmit={onSubmit} aria-busy={pending} className="mt-6 flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="username">
              GitHub username
            </label>
            <input
              ref={inputRef}
              id="username"
              name="username"
              defaultValue=""
              required
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              placeholder="octocat or github.com/…"
              className="min-h-11 w-full border border-line bg-surface px-3 text-fg"
            />
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-11 items-center justify-center bg-accent px-5 text-sm font-medium text-accent-fg hover:bg-inset disabled:opacity-50"
            >
              {pending ? "Checking…" : "Check"}
            </button>
          </form>
          {error ? (
            <p
              ref={errorRef}
              tabIndex={-1}
              className="mt-3 max-w-xl bg-no-bg px-3 py-3 text-sm text-no outline-none"
              role="alert"
            >
              {error}
            </p>
          ) : (
            <p className="mt-3 max-w-xl text-sm text-band-fg">
              Rules as of 24 Dec 2026. A fit is not an approval. Downloads, dependents, and foundation roles are not on the public profile.
            </p>
          )}
        </div>
      </header>

      <main id="result" className="inset-safe mx-auto w-full max-w-3xl py-8">
        {pending ? (
          <p className="text-muted" role="status">
            Reading public repositories, licenses, and merged pull requests…
          </p>
        ) : null}

        {!report && !pending ? (
          <section>
            <h2 className="text-2xl font-medium">What gets scored</h2>
            <dl className="mt-4 border-b border-line">
              {OFFERS.map(([title, line]) => (
                <div key={title} className="grid gap-1 border-t border-line py-3 sm:grid-cols-[13rem_1fr] sm:gap-4">
                  <dt className="font-medium text-fg">{title}</dt>
                  <dd className="text-muted">{line}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {facts && report ? (
          <div className="flex flex-col gap-8">
            <div>
              <h2 ref={answerRef} tabIndex={-1} className="text-2xl font-medium text-fg">
                {answerLine(report)}
              </h2>
              <p className="mt-2 text-sm text-muted">
                Checked {CHECKED.format(new Date(report.checkedAt))}. A fit is not an approval.
              </p>
            </div>

            <section className="bg-surface px-4 py-4">
              <div className="flex items-start gap-4">
                <img
                  src={facts.avatarUrl}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14"
                />
                <div className="min-w-0">
                  <h3 className="text-2xl font-medium">
                    <a
                      href={facts.htmlUrl}
                      className="underline decoration-line-strong underline-offset-4 hover:decoration-fg"
                    >
                      {facts.name ?? facts.login}
                    </a>
                  </h3>
                  <p className="text-sm text-muted" translate="no">
                    @{facts.login}
                  </p>
                  {facts.bio ? <p className="mt-2 break-words text-muted">{facts.bio}</p> : null}
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
                {[
                  ["Account", `${facts.accountYears.toFixed(1)} years`],
                  ["Owned repos", COUNT.format(facts.ownCount)],
                  ["Max stars", COUNT.format(facts.maxStars)],
                  [
                    "External PRs",
                    facts.externalMerged12 == null ? "Unknown" : COUNT.format(facts.externalMerged12),
                  ],
                ].map(([label, value]) => (
                  <div key={label} className="bg-surface px-3 py-2">
                    <dt className="text-sm text-subtle">{label}</dt>
                    <dd className="mt-1 text-lg font-medium text-fg tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              {cite ? (
                <p className="mt-3 text-sm text-muted">
                  Repo this check would cite:{" "}
                  <a
                    href={cite.url}
                    className="font-medium text-fg underline decoration-line-strong underline-offset-4"
                  >
                    {cite.name}
                  </a>{" "}
                  ({cite.license}, {COUNT.format(cite.stars)} stars)
                </p>
              ) : null}
              {facts.truncated ? (
                <p className="mt-3 text-sm text-subtle">
                  Only the {COUNT.format(facts.listedRepos)} most recently updated repositories were read. An older one could be missing.
                </p>
              ) : null}
              {facts.searchFailed ? (
                <p className="mt-3 text-sm text-mid">
                  GitHub search did not return pull requests. Those bars are marked unknown.
                </p>
              ) : null}
              {facts.externalPrs.length > 0 ? (
                <ul className="mt-3 border-t border-line">
                  {facts.externalPrs.slice(0, 4).map((pr) => (
                    <li key={pr.url} className="border-b border-line py-2 text-sm">
                      <a
                        href={pr.url}
                        className="font-medium text-fg underline decoration-line-strong underline-offset-4"
                      >
                        {pr.repo}
                      </a>
                      <p className="break-words text-muted">{pr.title}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>

            {GROUPS.map((group) => {
              const items = report.programs.filter((item) => item.verdict === group.verdict);
              if (items.length === 0) return null;
              return (
                <section key={group.verdict} className="flex flex-col gap-3">
                  <div>
                    <h2 className="text-2xl font-medium">
                      {group.title}
                      <span className="ml-2 text-muted tabular-nums">{items.length}</span>
                    </h2>
                    <p className="mt-1 text-sm text-muted">{group.hint}</p>
                  </div>
                  {items.map((item) => (
                    <ProgramCard key={item.id} program={item} />
                  ))}
                </section>
              );
            })}

            <AgentHandoff report={report} />
          </div>
        ) : null}
      </main>
      <footer className="inset-safe mx-auto w-full max-w-3xl pb-10 text-sm text-subtle">
        <p>
          The check runs in your browser against the public GitHub API.{" "}
          <a
            href="https://github.com/medlabib/grant-fit"
            className="text-fg underline decoration-line-strong underline-offset-4"
          >
            Source
          </a>
          .
        </p>
      </footer>
    </>
  );
}
