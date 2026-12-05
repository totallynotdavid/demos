import { challenges } from "../challenges/index.ts";

export function Header({ solved }: { solved: string[] }) {
  return (
    <header className="border-surface-border mb-8 flex items-center justify-between border-b py-4">
      <a href="#/" className="text-neon font-bold">
        &gt;_ DevProof
      </a>
      <span className="text-muted-foreground text-sm">
        {solved.length}/{challenges.length} solved
      </span>
    </header>
  );
}
