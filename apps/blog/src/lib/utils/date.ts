// A post date is a calendar day. `new Date` reads it as midnight UTC, so it is
// formatted in UTC to keep the day in every time zone.
export function formatPostDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
