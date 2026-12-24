import { useEffect, useRef, useState, type FormEvent } from "react";
import { Shell } from "@/components/shell";
import { NameTape, ShelfIndex } from "@/components/shelves";
import { ProgramPicks, TOP_FIVE, type PickId } from "@/components/picks";
import { loadReport } from "@/lib/grants/check";
import { SCORED_TOTAL } from "@/lib/grants/catalog";
import { buildAgentPrompt } from "@/lib/grants/prompt";
import type { Bar, Facts, ProgramResult, Report, Verdict } from "@/lib/grants/types";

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

function fillOf(value: number, cap: number): number {
  if (value <= 0) return 0;
  return Math.max(8, Math.min(100, Math.round((Math.log10(value + 1) / Math.log10(cap + 1)) * 100)));
}

function visiblePrograms(report: Report, pick: string[] | null): ProgramResult[] {
  if (pick == null) return report.programs;
  const chosen = new Set(pick);
  return report.programs.filter((item) => chosen.has(item.id));
}

function Completion({ bars }: { bars: Bar[] }) {
  const met = bars.filter((item) => item.status === "met").length;
  const unknown = bars.filter((item) => item.status === "unknown").length;
  return (
    <div className="complete">
      <p>
        {met} of {bars.length} met{unknown > 0 ? ` · ${unknown} unknown` : ""}
      </p>
      <div className="complete-track" aria-hidden="true">
        {bars.map((item) => (
          <i key={item.label} data-status={item.status} />
        ))}
      </div>
    </div>
  );
}

function ProfileRail({ facts }: { facts: Facts }) {
  const prs = facts.externalMerged12;
  const cells = [
    ["Years", facts.accountYears.toFixed(1), fillOf(facts.accountYears, 12)],
    ["Repos", COUNT.format(facts.ownCount), fillOf(facts.ownCount, 80)],
    ["Stars", COUNT.format(facts.maxStars), fillOf(facts.maxStars, 20000)],
    ["PRs", prs == null ? "—" : COUNT.format(prs), prs == null ? 0 : fillOf(prs, 80)],
  ] as const;
  return (
    <dl className="rail">
      {cells.map(([label, value, fill]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
          <div className="filament" aria-hidden="true">
            <span style={{ width: `${fill}%` }} />
          </div>
        </div>
      ))}
    </dl>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4.5v9M8.2 7.8 12 4l3.8 3.8M6 13.5v5h12v-5"
      />
    </svg>
  );
}

async function shareImage(report: Report, line: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#14110e";
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = "#d9230f";
  ctx.font = "italic 34px Fraunces, serif";
  ctx.fillText("Updated daily with Grok", 72, 92);
  ctx.fillStyle = "#f6f1e8";
  ctx.font = "italic 76px Fraunces, serif";
  ctx.fillText(`@${report.facts.login}`, 72, 200);
  ctx.fillStyle = "#d5cbbd";
  ctx.font = "32px Outfit, sans-serif";
  const words = line.replace(/\.$/, "").split(" ");
  let row = "";
  let y = 280;
  for (const word of words) {
    const next = row ? `${row} ${word}` : word;
    if (ctx.measureText(next).width > 980) {
      ctx.fillText(row, 72, y);
      row = word;
      y += 46;
    } else {
      row = next;
    }
  }
  if (row) ctx.fillText(row, 72, y);
  ctx.fillStyle = "#d9230f";
  ctx.fillRect(72, 540, 84, 10);
  ctx.fillStyle = "#cbbba6";
  ctx.font = "24px Outfit, sans-serif";
  ctx.fillText("medlabib.github.io/grant-fit", 180, 552);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const file = new File([blob], `grant-fit-${report.facts.login}.png`, { type: "image/png" });
  const payload = { files: [file], title: "Grant fit", text: line };
  if (navigator.canShare?.(payload)) {
    await navigator.share(payload);
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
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
        <Completion bars={program.bars} />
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
  const [pick, setPick] = useState<string[] | null>(null);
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
        <ProgramPicks
          all={pick == null}
          selected={pick ?? TOP_FIVE.map((item) => item.id)}
          onAll={() => setPick(null)}
          onToggle={(id: PickId) =>
            setPick((current) => {
              const base = current ?? TOP_FIVE.map((item) => item.id);
              return base.includes(id) ? base.filter((item) => item !== id) : [...base, id];
            })
          }
        />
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
            {(() => {
              const programs = visiblePrograms(report, pick);
              const view = { ...report, programs };
              const line = programs.length === 0 ? "Pick at least one, or check all." : answerLine(view);
              return (
                <>
            <div>
              <div className="answer-row">
                <h2 ref={answerRef} tabIndex={-1} className="answer">
                  {line}
                </h2>
                <button
                  type="button"
                  className="share"
                  aria-label="Share as an image"
                  onClick={() => void shareImage(view, line)}
                >
                  <ShareIcon />
                </button>
              </div>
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
              <ProfileRail facts={facts} />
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
                  {facts.externalPrs.slice(0, 2).map((pr) => (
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
              const items = programs.filter((item) => item.verdict === group.verdict);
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

            <AgentHandoff report={view} />
                </>
              );
            })()}
          </div>
        ) : null}
      </main>
    </Shell>
  );
}
