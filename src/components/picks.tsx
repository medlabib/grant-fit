export const TOP_FIVE = [
  { id: "claude", name: "Claude" },
  { id: "codex", name: "Codex" },
  { id: "copilot", name: "Copilot" },
  { id: "exa", name: "Exa" },
  { id: "kilo", name: "Kilo" },
] as const;

export type PickId = (typeof TOP_FIVE)[number]["id"];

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
      <path fill="currentColor" d="M9 22h14v2.4H9z" opacity="0.85" />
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

function KiloMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path fill="currentColor" d="M8 6h3.2v8.2L20.8 6H25L15.2 16 25 26h-4.2l-9.6-8.4V26H8Z" />
    </svg>
  );
}

const MARKS = {
  claude: ClaudeMark,
  codex: CodexMark,
  copilot: CopilotMark,
  exa: ExaMark,
  kilo: KiloMark,
} as const;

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
    <div className="ruler" role="group" aria-label="What to check">
      <button type="button" className="notch notch-all" aria-pressed={all} onClick={onAll}>
        <span>All</span>
      </button>
      {TOP_FIVE.map((item) => {
        const Mark = MARKS[item.id];
        const on = all || selected.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            className="notch"
            aria-pressed={on}
            aria-label={item.name}
            onClick={() => onToggle(item.id)}
          >
            <Mark />
            <span>{item.name}</span>
          </button>
        );
      })}
    </div>
  );
}
