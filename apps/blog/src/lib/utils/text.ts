const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: '"',
};

function decodeEntity(entity: string, name: string): string {
  if (!name.startsWith("#")) return NAMED_ENTITIES[name] ?? entity;
  const hex = name[1] === "x" || name[1] === "X";
  return String.fromCodePoint(
    Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10),
  );
}

// Reads the HTML that Svelte renders from a post, not arbitrary HTML. The `h1`
// is the post title, which search counts on its own.
export function postBodyText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<h1[\s>][\s\S]*?<\/h1>/g, " ")
    .replace(
      /<\/(p|h[2-6]|li|ul|ol|pre|blockquote|div|td|th|tr)>|<br\b/g,
      " $&",
    )
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, decodeEntity)
    .replace(/\s+/g, " ")
    .trim();
}
