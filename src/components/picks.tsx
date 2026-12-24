export const TOP_PICKS = [
  { id: "claude", name: "Claude" },
  { id: "codex", name: "Codex" },
  { id: "copilot", name: "Copilot" },
  { id: "exa", name: "Exa" },
] as const;

export type PickId = (typeof TOP_PICKS)[number]["id"];

function AllMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="currentColor" d="M5 5h9v9H5zm13 0h9v9h-9zM5 18h9v9H5zm13 0h9v9h-9z" />
    </svg>
  );
}

function ClaudeMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 4.5 18.2 12 26 10.2 20.4 16 26 21.8 18.2 20 16 27.5 13.8 20 6 21.8 11.6 16 6 10.2 13.8 12Z"
      />
    </svg>
  );
}

function CodexMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
        d="M12 8h10v6H12zM10 18h10v6H10z"
      />
      <path fill="currentColor" d="M8 14.2h6.2v2.4H8z" />
    </svg>
  );
}

function CopilotMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="currentColor" d="M7 18.5 16 7l9 11.5h-5.2L16 13.2 12.2 18.5Z" />
      <path fill="currentColor" d="M9 22h14v2.4H9z" />
    </svg>
  );
}

function ExaMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="14" cy="14" r="6.2" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path fill="currentColor" d="m18.2 18.2 6.2 6.2-1.8 1.8-6.2-6.2z" />
    </svg>
  );
}

const MARKS = {
  claude: ClaudeMark,
  codex: CodexMark,
  copilot: CopilotMark,
  exa: ExaMark,
} as const;

function choiceLine(all: boolean, selected: readonly string[]): string {
  if (all) return "Checking every plan";
  const names = TOP_PICKS.filter((item) => selected.includes(item.id)).map((item) => item.name);
  if (names.length === 0) return "Nothing selected. Pick one, or All.";
  if (names.length === 1) return `Checking ${names[0]} only`;
  const last = names[names.length - 1];
  return `Checking ${names.slice(0, -1).join(", ")} and ${last}`;
}

export function ProgramPicks({
  all,
  selected,
  onAll,
  onToggle,
}: {
  all: boolean;
  selected: readonly string[];
  onAll: () => void;
  onToggle: (id: PickId) => void;
}) {
  return (
    <div className="pick">
      <div className="ruler" role="group" aria-label="What to check">
        <button type="button" className="notch" aria-pressed={all} onClick={onAll}>
          <AllMark />
          <span>All</span>
        </button>
        {TOP_PICKS.map((item) => {
          const Mark = MARKS[item.id];
          const on = !all && selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className="notch"
              aria-pressed={on}
              onClick={() => onToggle(item.id)}
            >
              <Mark />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
      <p className="pick-line">{choiceLine(all, selected)}</p>
    </div>
  );
}
