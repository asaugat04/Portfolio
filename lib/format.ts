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
