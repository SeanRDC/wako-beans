/** We roast on Tuesdays. Orders close at the end of Monday, Manila time. */
const ROAST_DAY = 2;
const MANILA_OFFSET_MS = 8 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type RoastTimes = {
  /** the start of the next roast day in Manila */
  roast: Date;
  /** the day after the roast, when orders leave */
  ships: Date;
  /** milliseconds until orders close for that roast */
  left: number;
};

export function nextRoast(now: Date = new Date()): RoastTimes {
  // Shift the clock to Manila, so the UTC getters read as Manila wall time.
  const manila = new Date(now.getTime() + MANILA_OFFSET_MS);
  const midnight = Date.UTC(manila.getUTCFullYear(), manila.getUTCMonth(), manila.getUTCDate());
  const day = manila.getUTCDay();
  // On a roast day the batch is already closed: the next one is a week away.
  const ahead = day === ROAST_DAY ? 7 : (ROAST_DAY - day + 7) % 7;
  const roast = new Date(midnight + ahead * DAY_MS - MANILA_OFFSET_MS);
  return { roast, ships: new Date(roast.getTime() + DAY_MS), left: roast.getTime() - now.getTime() };
}

const dayFormat = new Intl.DateTimeFormat("en-PH", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Manila" });

export const formatDay = (date: Date) => dayFormat.format(date);

export function formatLeft(ms: number) {
  const minutes = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  if (d > 0) return `${d} ${d === 1 ? "day" : "days"} ${h} h`;
  if (h > 0) return `${h} h ${m} min`;
  return `${m} min`;
}

/** The coffee of the week changes with every roast, in the order of the shelf. */
export function weekIndex(now: Date, count: number) {
  const week = Math.floor((nextRoast(now).roast.getTime() + MANILA_OFFSET_MS) / (7 * DAY_MS));
  return ((week % count) + count) % count;
}
