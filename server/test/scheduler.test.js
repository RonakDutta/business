const test = require("node:test");
const assert = require("node:assert");
const { planMissingDates } = require("../utils/scheduler");

const now = new Date("2026-12-22T10:00:00+05:30").getTime();
const event = (date, cancelled = false) => ({ date, cancelled });

function plan(events, options = {}) {
  return planMissingDates({ events, editionsAhead: 3, now, ...options });
}

test("carries the fortnight on from the last meetup", () => {
  assert.deepStrictEqual(plan([event("2026-06-20"), event("2026-07-04")]), [
    "2027-01-02",
    "2027-01-16",
    "2027-01-30",
  ]);
});

test("still finds dates when there are no events at all", () => {
  assert.strictEqual(plan([]).length, 3);
});

test("adds nothing when enough editions are up", () => {
  const events = ["2026-12-19", "2027-01-02", "2027-01-16", "2027-01-30"].map((d) => event(d));
  assert.deepStrictEqual(plan(events), []);
});

test("does not put back a deleted date", () => {
  const dates = plan([event("2026-12-19")], { skippedDates: ["2027-01-16"] });
  assert.deepStrictEqual(dates, ["2027-01-02", "2027-01-30", "2027-02-13"]);
});

test("a cancelled edition keeps its slot but does not count as open", () => {
  const dates = plan([event("2026-12-19"), event("2027-01-02", true)]);
  assert.deepStrictEqual(dates, ["2027-01-16", "2027-01-30", "2027-02-13"]);
});

test("a meetup moved by a week fills the slot it came from", () => {
  const events = ["2026-12-19", "2027-01-09", "2027-01-16", "2027-01-30"].map((d) => event(d));
  assert.deepStrictEqual(plan(events), []);
});

test("a one-off weekday event does not move the meetup off Saturday", () => {
  const dates = plan([event("2026-12-05"), event("2026-12-16")]);
  assert.deepStrictEqual(dates, ["2027-01-02", "2027-01-16", "2027-01-30"]);
});

test("today's meetup counts as upcoming until it ends", () => {
  const morning = new Date("2027-01-02T10:00:00+05:30").getTime();
  const afternoon = new Date("2027-01-02T14:00:00+05:30").getTime();
  const events = [event("2026-12-19"), event("2027-01-02")];
  assert.strictEqual(plan(events, { now: morning, editionsAhead: 1 }).length, 0);
  assert.deepStrictEqual(plan(events, { now: afternoon, editionsAhead: 1 }), ["2027-01-16"]);
});
