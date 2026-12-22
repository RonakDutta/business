import { DEFAULT_DESCRIPTION } from "../data/events.js";
import { eventDateLabel, eventWhenHeadline } from "./format.js";
import { isResolvedImage } from "./image.js";

// Real photos of the room, for meetups that don't have their own image yet.
// They alternate by date so a row of upcoming cards isn't the same photo.
const DEFAULT_COVERS = ["/images/events/cover-1.jpg", "/images/events/cover-2.jpg"];

function defaultCover(date) {
  const fortnight = Math.floor(Date.parse(date) / (14 * 86400000));
  return DEFAULT_COVERS[fortnight % DEFAULT_COVERS.length];
}

// Turns one event from the API into the shape the pages use.
// The date doubles as the id, because that is what the URL shows
// (/events/2026-07-18). serverId is the real database id used for API calls.
export function buildEvent(eventFromApi, venue) {
  const date = eventFromApi.date;
  const attendeeCount = eventFromApi.attendeeCount || 0;
  const isPast = eventFromApi.isPast;
  const photos = eventFromApi.photos || [];

  const gallery = photos.map((url, index) => ({
    id: eventFromApi.gallery?.[index]?.id || `${date}-${index + 1}`,
    src: isResolvedImage(url) ? url : `/images/gallery/${date}/${url}`,
    alt: eventFromApi.gallery?.[index]?.alt || "",
  }));

  return {
    id: date,
    serverId: eventFromApi.id,

    title: eventFromApi.title,
    entryFee: eventFromApi.entryFee,
    description: eventFromApi.description?.length
      ? eventFromApi.description
      : DEFAULT_DESCRIPTION,
    // `ownImage` is the one an organiser uploaded. `image` always has something.
    ownImage: eventFromApi.image || "",
    image: eventFromApi.image || gallery[0]?.src || defaultCover(date),
    autoCreated: Boolean(eventFromApi.autoCreated),

    cancelled: eventFromApi.cancelled,
    status: eventFromApi.status,
    isPast,

    startsAt: `${date}T11:00:00+05:30`,
    endsAt: `${date}T13:00:00+05:30`,
    date: eventDateLabel(date, isPast),
    when: {
      headline: eventWhenHeadline(date),
      repeat: eventFromApi.cancelled
        ? "This edition was cancelled"
        : isPast
          ? "This edition has ended"
          : "Every second Saturday",
    },

    location: venue,
    place: isPast
      ? `${venue.shortName} · ${attendeeCount} attended`
      : `${venue.shortName} · In person`,
    helpline: venue.helpline,

    attendeeCount,
    attendees: (eventFromApi.attendees || []).map((person) => ({
      id: person.id,
      name: person.name,
      role: "Member",
    })),

    photos,
    gallery,
  };
}

export const sortByDateAsc = (a, b) => a.startsAt.localeCompare(b.startsAt);
export const sortByDateDesc = (a, b) => b.startsAt.localeCompare(a.startsAt);
