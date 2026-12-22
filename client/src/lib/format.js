/** "Free" or "₹150", one source of truth for how price renders. */
export const priceLabel = (entryFee) =>
  !entryFee ? "Free" : `₹${entryFee.toLocaleString("en-IN")}`;

export const isFree = (entryFee) => !entryFee;

/** Google Calendar wants UTC basic-format: 20260724T130000Z */
const toCalendarStamp = (iso) =>
  new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");

export function googleCalendarUrl(event) {
  const { location } = event;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toCalendarStamp(event.startsAt)}/${toCalendarStamp(event.endsAt)}`,
    details: event.description?.[0] || "",
    location: [location?.name, location?.address, location?.city]
      .filter(Boolean)
      .join(", "),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** Text query used for both the maps link and the embedded map. */
const locationQuery = (location) =>
  [location?.name, location?.address, location?.city]
    .filter(Boolean)
    .join(", ");

export const isOnline = (location) => /online/i.test(location?.name || "");

/**
 * Embed URL for the map iframe. Returns null for online events.
 * With VITE_GOOGLE_MAPS_API_KEY set, uses the official Maps Embed API;
 * otherwise falls back to the keyless output=embed endpoint.
 */
export function mapEmbedUrl(location) {
  if (!location || isOnline(location)) return null;

  const q = encodeURIComponent(locationQuery(location));
  const key = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;

  return key
    ? `https://www.google.com/maps/embed/v1/place?key=${key}&q=${q}&zoom=15`
    : `https://maps.google.com/maps?q=${q}&z=15&output=embed`;
}

export function mapsUrl(location) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    locationQuery(location),
  )}`;
}

export const eventUrl = (event) =>
  `${window.location.origin}/events/${encodeURIComponent(event.id)}`;

/* ---------------------------------------------------------------------------
   EVENT DATES

   Built from the plain "YYYY-MM-DD" string rather than a parsed Date, so the
   label never shifts because of the reader's timezone. Every meetup is
   11:00 AM - 1:00 PM IST.
   --------------------------------------------------------------------------- */

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const parts = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return { y, m, d, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
};

/** The pieces of a date, for calendar chips: { day, month, weekday, year }. */
export function dateParts(dateStr) {
  const { y, m, d, wd } = parts(dateStr);
  return { day: d, month: MONTHS[m - 1], weekday: WEEKDAYS[wd], year: y };
}

/** "Sat, 2 Jan 2027" */
export function shortDate(dateStr) {
  const { day, month, weekday, year } = dateParts(dateStr);
  return `${weekday.slice(0, 3)}, ${day} ${month} ${year}`;
}

/** Card label. Upcoming leads with the time; past leads with the year. */
export function eventDateLabel(dateStr, past, startTime = "11:00 AM") {
  if (past) return shortDate(dateStr);
  const { day, month, weekday } = dateParts(dateStr);
  return `${weekday.slice(0, 3)}, ${day} ${month} · ${startTime}`;
}

/** Sidebar headline, e.g. "Saturday, 18 Jul · 11:00 AM to 1:00 PM IST" */
export function eventWhenHeadline(
  dateStr,
  startTime = "11:00 AM",
  endTime = "1:00 PM",
) {
  const { day, month, weekday } = dateParts(dateStr);
  return `${weekday}, ${day} ${month} · ${startTime} to ${endTime} IST`;
}

/** When a meetup on this date is over, as a timestamp. */
export const eventEndTime = (dateStr) =>
  new Date(`${dateStr}T13:00:00+05:30`).getTime();

/** The next date in the fortnight that hasn't happened yet. */
export function nextSaturdayAfter(lastDate) {
  if (!lastDate) return null;

  const date = new Date(`${lastDate}T00:00:00Z`);
  let next = lastDate;
  while (eventEndTime(next) < Date.now()) {
    date.setUTCDate(date.getUTCDate() + 14);
    next = date.toISOString().slice(0, 10);
  }
  return next;
}

/** "in 11 days", "tomorrow", "today" */
export function daysAway(dateStr) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const days = Math.round((Date.parse(dateStr) - Date.parse(today)) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  return `in ${days} days`;
}

/** "2 hr ago", "3 days ago", or the date once it is a week old. */
export function timeAgo(iso) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
