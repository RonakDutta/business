const pool = require("../db");
const { isPastEvent, addDays, daysBetween, isSaturday } = require("./dates");

/*
  The auto-scheduler.

  Meetups run every second Saturday, but someone had to remember to add each
  date by hand. When nobody did, every event slipped into the past and the
  whole site looked empty. This keeps the next few editions on the calendar.

  It never touches an event that already exists, it never re-adds a date an
  organiser deleted, and it can be switched off in the organiser console.
*/

const DAYS_BETWEEN_MEETUPS = 14;

// Only used when there are no events at all to work out the rhythm from.
const FALLBACK_ANCHOR = "2026-07-04";

// How often a page visit is allowed to trigger a check.
const CHECK_EVERY_MS = 10 * 60 * 1000;

// Works out which dates are missing. No database here, so it is easy to test.
function planMissingDates({ events, skippedDates = [], editionsAhead, now = Date.now() }) {
  const past = events.filter((event) => isPastEvent(event.date, now));
  const future = events.filter((event) => !isPastEvent(event.date, now));

  // Start from the last Saturday we actually met, so the fortnight carries on.
  const pastSaturdays = past.map((event) => event.date).filter(isSaturday).sort();
  let cursor = pastSaturdays[pastSaturdays.length - 1];

  if (!cursor) {
    const firstSaturday = future.map((event) => event.date).filter(isSaturday).sort()[0];
    cursor = firstSaturday ? addDays(firstSaturday, -DAYS_BETWEEN_MEETUPS) : FALLBACK_ANCHOR;
  }

  const missing = [];
  let openEditions = 0;

  for (let i = 0; i < 1000 && openEditions < editionsAhead; i++) {
    const previous = cursor;
    cursor = addDays(cursor, DAYS_BETWEEN_MEETUPS);

    // An event within a week either side already fills this slot. That covers
    // an edition the organisers moved to the Saturday before or after.
    const nearby = future
      .filter((event) => event.date > previous)
      .filter((event) => Math.abs(daysBetween(cursor, event.date)) <= 7)
      .sort(
        (a, b) =>
          Math.abs(daysBetween(cursor, a.date)) - Math.abs(daysBetween(cursor, b.date)) ||
          a.date.localeCompare(b.date),
      )[0];

    if (nearby) {
      if (isSaturday(nearby.date)) {
        cursor = nearby.date;
      }
      if (!nearby.cancelled) {
        openEditions++;
      }
      continue;
    }

    if (isPastEvent(cursor, now) || skippedDates.includes(cursor)) {
      continue;
    }

    missing.push(cursor);
    openEditions++;
  }

  return missing;
}

async function topUpSchedule() {
  const settingsRows = await pool.query("SELECT * FROM settings WHERE id = 1");
  const settings = settingsRows.rows[0];

  if (!settings || !settings.auto_schedule) {
    return [];
  }

  const eventRows = await pool.query("SELECT event_date, cancelled FROM events");
  const skippedRows = await pool.query("SELECT event_date FROM skipped_dates");

  const missing = planMissingDates({
    events: eventRows.rows.map((row) => ({ date: row.event_date, cancelled: row.cancelled })),
    skippedDates: skippedRows.rows.map((row) => row.event_date),
    editionsAhead: settings.editions_ahead,
  });

  for (const date of missing) {
    await pool.query(
      `INSERT INTO events (event_date, entry_fee, auto_created)
       VALUES ($1, $2, true)
       ON CONFLICT (event_date) DO NOTHING`,
      [date, settings.default_fee],
    );
  }

  if (missing.length > 0) {
    console.log("Added upcoming meetups:", missing.join(", "));
  }

  return missing;
}

let lastCheck = 0;

// Called when someone loads the events. Free hosting puts the server to sleep,
// so a timer can't be relied on, but a visitor always wakes it up.
async function topUpScheduleIfDue() {
  if (Date.now() - lastCheck < CHECK_EVERY_MS) {
    return;
  }

  lastCheck = Date.now();

  try {
    await topUpSchedule();
  } catch (err) {
    // Never let this stop the events from loading.
    console.error("Could not top up the schedule:", err.message);
  }
}

module.exports = { planMissingDates, topUpSchedule, topUpScheduleIfDue };
