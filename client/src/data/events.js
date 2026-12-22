// Fixed content for the site. Everything about actual meetups now comes
// from the backend; only these stay in the code.

// Placeholder figures for now, swap them for the real ones.
export const stats = [
  { id: "editions", value: 180, suffix: "+", label: "Editions hosted" },
  { id: "members", value: 1200, suffix: "+", label: "Community members" },
  { id: "connections", value: 1500, suffix: "+", label: "Connections made" },
];

// Who the meetup is for, shown under the explanation.
export const audience = [
  "Side hustlers",
  "Entrepreneurs",
  "Aspiring start-ups",
  "Dreamers who follow through",
];

// Every meetup is run by the same person, so this is not stored per event.
export const HOST = {
  id: "host",
  name: "Vishal S.",
  role: "Super organiser",
};

export const DEFAULT_TITLE = "Business4.0 Meetup (Entry Fee Applicable)";

// Shown when a meetup has no description of its own.
export const DEFAULT_DESCRIPTION = [
  "If you run a start-up, work in one, or want to, come and spend two hours with people who are doing the same. Everyone introduces themselves, says what they're building and what they're stuck on, and the room takes it from there.",
  "Keep an extra couple of hours in hand. The conversations usually overflow.",
];
