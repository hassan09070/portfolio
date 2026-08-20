"use client";

export default function SuggestionChips({
  chips,
  onPick,
  disabled,
  animate,
}: {
  chips: string[];
  onPick: (text: string) => void;
  disabled?: boolean;
  animate?: boolean;
}) {
  if (chips.length === 0) return null;
  return (
    <div
      className="flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible"
      role="group"
      aria-label="Suggested questions"
    >
      {chips.map((chip, i) => (
        <button
          key={chip}
          type="button"
          disabled={disabled}
          onClick={() => onPick(chip)}
          style={animate ? { animationDelay: `${300 + i * 90}ms` } : undefined}
          className={`${animate ? "chip-rise" : ""} shrink-0 rounded-full bg-accent-soft px-3.5 py-1.5 text-[13px] font-medium text-accent transition-transform duration-150 hover:scale-[1.03] disabled:opacity-50`}
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
