const toText = (date, options) => new Date(date).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });

/** "3 April 2026" from "2026-04-03" or a full time. */
export const formatDate = (date) => toText(date, { day: "numeric", month: "long", year: "numeric" });

/** "3 Apr" */
export const formatShortDate = (date) => toText(date, { day: "numeric", month: "short" });

const words = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "5 minutes ago", "yesterday", "in 6 days" */
export function fromNow(time) {
  const minutes = (new Date(time).getTime() - Date.now()) / 60_000;
  if (Math.abs(minutes) < 1) return "just now";
  if (Math.abs(minutes) < 60) return words.format(Math.round(minutes), "minute");
  if (Math.abs(minutes) < 24 * 60) return words.format(Math.round(minutes / 60), "hour");
  return words.format(Math.round(minutes / (24 * 60)), "day");
}

/** The page number in the address. Anything that isn't a number counts as 1. */
export const readPage = (value) => Math.min(100_000, Math.max(1, Math.trunc(Number(value)) || 1));
