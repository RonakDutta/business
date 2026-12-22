// Every meetup runs 11:00 AM to 1:00 PM IST. It counts as past once it ends.
function isPastEvent(eventDate, now = Date.now()) {
  const endTime = new Date(`${eventDate}T13:00:00+05:30`);
  return endTime.getTime() < now;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysBetween(from, to) {
  const start = new Date(`${from}T00:00:00Z`).getTime();
  const end = new Date(`${to}T00:00:00Z`).getTime();
  return Math.round((end - start) / (24 * 60 * 60 * 1000));
}

function isSaturday(dateString) {
  return new Date(`${dateString}T00:00:00Z`).getUTCDay() === 6;
}

module.exports = { isPastEvent, isValidDate, addDays, daysBetween, isSaturday };
