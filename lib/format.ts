const month = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
const day = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatMonth = (date: Date) => month.format(date);
export const formatDay = (date: Date) => day.format(date);

export function formatPeriod(start: Date | null, end: Date | null, openEnded = false) {
  if (start) return `${formatMonth(start)} to ${end ? formatMonth(end) : "now"}`;
  if (end) return formatMonth(end);
  return openEnded ? "now" : "";
}

export const paragraphs = (text: string) => text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);

/** Takes a short first sentence off a text, to set it large. A long one stays where it is. */
export function splitOpening(text: string, longest = 70) {
  const [, opening, rest] = text.match(/^(.+?[.!?])(?:\s+([\s\S]*))?$/) ?? [];
  return opening && opening.length <= longest ? { opening, rest: rest ?? "" } : { opening: null, rest: text };
}
