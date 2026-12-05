export function formatValue(value: unknown): string {
  return JSON.stringify(value);
}

export function formatCall(entry: string, args: unknown[]): string {
  return `${entry}(${args.map(formatValue).join(", ")})`;
}
