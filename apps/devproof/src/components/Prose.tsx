/** Renders `backticked` spans of a prompt as code. */
export function Prose({ text }: { text: string }) {
  return (
    <p className="leading-relaxed">
      {text.split("`").map((part, index) =>
        index % 2 ? (
          // The parts of a fixed string never move.
          <code
            key={index}
            className="bg-surface-hover border-surface-border rounded border px-1 break-words"
          >
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </p>
  );
}
