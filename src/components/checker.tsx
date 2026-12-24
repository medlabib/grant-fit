import { useEffect, useRef, useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { NameTape, ShelfIndex } from "@/components/shelves";
import { loadReport } from "@/lib/grants/check";
import { SCORED_TOTAL } from "@/lib/grants/catalog";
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

function verdictLabel(verdict: Verdict): string {
  if (verdict === "likely") return "Likely";
  if (verdict === "possible") return "Possible";
  if (verdict === "ready") return "Ready";
  return "Unlikely";
}

function ProgramCard({ program }: { program: ProgramResult }) {
  const open = program.verdict === "likely" || program.verdict === "possible";
  return (
    <article className="ticket" data-verdict={program.verdict}>
      <div className="ticket-stub">
        <span>{verdictLabel(program.verdict)}</span>
      </div>
      <div className="ticket-body">
        <h3>{program.name}</h3>
        <p className="ticket-kicker">{program.provider}</p>
        <p>{program.what}</p>
        <p className="ticket-why">{program.why}</p>
        <details open={open}>
          <summary>How this was scored</summary>
          <ul className="bars">
            {program.bars.map((item) => (
              <li key={item.label}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-medium">{item.label}</p>
                  <p className="w-16 shrink-0 text-right font-medium">{STATUS_MARK[item.status]}</p>
                </div>
                <p className="ticket-why">{item.yours}</p>
                <p className="text-sm text-subtle">Needs {item.needs}</p>
              </li>
            ))}
          </ul>
        </details>
        <a href={program.applyUrl} target="_blank" rel="noreferrer" className="ticket-link">
          {program.applyLabel}
        </a>
      </div>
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
    <section className="border-t border-line pt-8">
      <h2 className="font-display text-3xl font-medium">Hand this to your agent</h2>
      <p className="mt-2 max-w-xl text-muted">
        The prompt asks your agent to keep a checklist and draft only the forms these numbers support. It does not send anything.
      </p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={copyOnly}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-pine px-4 text-sm font-medium text-on-pine hover:bg-pine-hover disabled:opacity-50"
        >
          {copied ? "Copied" : "Copy prompt"}
        </button>
        {AGENTS.map((agent) => (
          <button
            key={agent.id}
            type="button"
            onClick={() => handOff(agent.href)}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-surface px-4 text-sm font-medium text-fg ring-1 ring-line hover:bg-bg"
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
        className="mt-4 w-full resize-y rounded-md bg-surface p-3 font-mono text-xs leading-normal text-fg ring-1 ring-line"
        aria-label="Agent prompt"
      />
    </section>
  );
}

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
    <Shell>
      <a
        href="#result"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30 focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to result
      </a>
      <section className="poster inset-safe">
        <p className="poster-ghost" aria-hidden="true">
          fit
        </p>
        <p className="poster-kicker">
          Updated daily with <a href="https://grok.com/">Grok</a>
        </p>
        <h1>Which free plans fit this account.</h1>
        <form onSubmit={onSubmit} aria-busy={pending} className="poster-form">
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
          />
          <button type="submit" disabled={pending}>
            {pending ? "Checking…" : "Check"}
          </button>
        </form>
        {error ? (
          <p ref={errorRef} tabIndex={-1} className="poster-note" role="alert">
            {error}
          </p>
        ) : (
          <p className="poster-note">
            {SCORED_TOTAL} plans are scored from the public profile. A fit is not an approval. The other shelves are real offers this check will not guess.
          </p>
        )}
      </section>
      <NameTape />

      <main id="result" className={pending ? "sheet inset-safe is-printing" : "sheet inset-safe"}>
        {pending ? (
          <p className="text-muted" role="status">
            Reading public repositories, licenses, and merged pull requests…
          </p>
        ) : null}

        {!report && !pending ? (
          <section>
            <h2 className="font-display text-3xl font-medium">The shelves</h2>
            <p className="mt-2 max-w-xl text-muted">
              Downloads, dependents, and foundation roles are not on the public profile.
            </p>
            <div className="mt-4">
              <ShelfIndex />
            </div>
          </section>
        ) : null}

        {facts && report ? (
          <div className="flex flex-col gap-8">
            <div>
              <h2 ref={answerRef} tabIndex={-1} className="answer">
                {answerLine(report)}
              </h2>
              <p className="mt-2 text-sm text-muted">
                Checked {CHECKED.format(new Date(report.checkedAt))}. A fit is not an approval.
              </p>
            </div>

            <section>
              <div className="who">
                <img src={facts.avatarUrl} alt="" width={56} height={56} />
                <div className="min-w-0">
                  <h3>
                    <a href={facts.htmlUrl} className="underline decoration-line underline-offset-4">
                      {facts.name ?? facts.login}
                    </a>
                  </h3>
                  <p className="text-sm text-muted" translate="no">
                    @{facts.login}
                  </p>
                  {facts.bio ? <p className="mt-2 text-muted">{facts.bio}</p> : null}
                </div>
              </div>
              <dl className="receipt">
                {[
                  ["Account", `${facts.accountYears.toFixed(1)} years`],
                  ["Owned repos", COUNT.format(facts.ownCount)],
                  ["Max stars", COUNT.format(facts.maxStars)],
                  [
                    "External PRs",
                    facts.externalMerged12 == null ? "Unknown" : COUNT.format(facts.externalMerged12),
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-subtle">{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {cite ? (
                <p className="mt-3 text-sm text-muted">
                  Repo this check would cite:{" "}
                  <a
                    href={cite.url}
                    className="font-medium text-fg underline decoration-line underline-offset-4"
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
                <ul className="mt-4 flex flex-col gap-3">
                  {facts.externalPrs.slice(0, 4).map((pr) => (
                    <li key={pr.url} className="text-sm">
                      <a
                        href={pr.url}
                        className="font-medium text-fg underline decoration-line underline-offset-4"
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
                <section key={group.verdict} className="stack">
                  <div>
                    <h2 className="font-display text-3xl font-medium">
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
    </Shell>
  );
}
