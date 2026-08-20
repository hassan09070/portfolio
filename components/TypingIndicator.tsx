export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-2" aria-label="Assistant is typing">
      <span className="typing-dot h-2 w-2 rounded-full bg-ink-muted" />
      <span className="typing-dot h-2 w-2 rounded-full bg-ink-muted" />
      <span className="typing-dot h-2 w-2 rounded-full bg-ink-muted" />
    </div>
  );
}
