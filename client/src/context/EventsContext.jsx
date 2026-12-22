import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { eventsApi } from "../api";
import { buildEvent, sortByDateAsc, sortByDateDesc } from "../lib/events-model.js";
import { nextSaturdayAfter } from "../lib/format.js";
import { useSite } from "./SiteContext.jsx";
import { dataUrlToBlob, isUploadedImage } from "../lib/image.js";

const EventsContext = createContext(null);

export function EventsProvider({ children }) {
  const { venue } = useSite();
  const [eventsFromServer, setEventsFromServer] = useState([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");

  const events = useMemo(
    () => eventsFromServer.map((event) => buildEvent(event, venue)),
    [eventsFromServer, venue],
  );

  useEffect(() => {
    loadEvents().finally(() => setReady(true));
  }, []);

  async function loadEvents() {
    try {
      setEventsFromServer(await eventsApi.getEvents());
      setLoadError("");
    } catch (error) {
      // Keep whatever is already on screen.
      console.error("Could not load events:", error.message);
      setLoadError(error.message);
    }
  }

  // Newly picked images are data URLs, so turn them into files the server
  // can upload to Cloudinary. Images that are already online are left alone.
  async function uploadNewPhotos(eventId, photos = []) {
    for (const photo of photos) {
      if (isUploadedImage(photo)) {
        await eventsApi.addPhoto(eventId, dataUrlToBlob(photo));
      }
    }
  }

  async function addEvent(form) {
    try {
      const created = await eventsApi.createEvent({
        date: form.date,
        title: form.title,
        entryFee: form.entryFee,
        attendeeCount: form.attendeeCount,
        description: form.description,
        image: isUploadedImage(form.image) ? dataUrlToBlob(form.image) : undefined,
      });

      await uploadNewPhotos(created.id, form.photos);
      await loadEvents();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  // Pages pass the date (what the URL shows), so look up the database id.
  function getServerId(eventId) {
    return events.find((event) => event.id === eventId)?.serverId;
  }

  async function updateEvent(eventId, form) {
    const serverId = getServerId(eventId);
    if (!serverId) return { ok: false, error: "That event no longer exists." };

    try {
      await eventsApi.updateEvent(serverId, {
        date: form.date,
        title: form.title,
        entryFee: form.entryFee,
        attendeeCount: form.attendeeCount,
        cancelled: form.cancelled,
        description: form.description,
        image: isUploadedImage(form.image) ? dataUrlToBlob(form.image) : undefined,
        removeImage: form.image ? undefined : true,
      });

      for (const photoId of form.removedPhotoIds || []) {
        await eventsApi.deletePhoto(photoId);
      }

      await uploadNewPhotos(serverId, form.photos);
      await loadEvents();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  async function setEventCancelled(eventId, cancelled) {
    const serverId = getServerId(eventId);
    if (!serverId) return { ok: false, error: "That event no longer exists." };

    try {
      await eventsApi.updateEvent(serverId, { cancelled });
      await loadEvents();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  async function removeEvent(eventId) {
    const serverId = getServerId(eventId);
    if (!serverId) return { ok: false, error: "That event no longer exists." };

    try {
      await eventsApi.deleteEvent(serverId);
      await loadEvents();
      return { ok: true };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  function getEventById(eventId) {
    return events.find((event) => event.id === eventId);
  }

  const upcomingEvents = events.filter((event) => !event.isPast).sort(sortByDateAsc);
  const pastEvents = events
    .filter((event) => event.isPast && !event.cancelled)
    .sort(sortByDateDesc);

  // The one the whole site points at: the first meetup that is still on.
  const nextEvent = upcomingEvents.find((event) => !event.cancelled) || null;

  // If nothing is up yet, the fortnight still tells us when the next one falls.
  const expectedDate = nextEvent ? null : nextSaturdayAfter(pastEvents[0]?.id || "2026-07-04");

  const albums = pastEvents
    .filter((event) => event.gallery.length > 0)
    .map((event) => ({
      id: event.id,
      title: event.title,
      date: event.date,
      place: event.place,
      status: event.status,
      cover: event.image,
      photos: event.gallery,
      count: event.gallery.length,
    }));

  const photos = albums.flatMap((album) => album.photos).slice(0, 6);

  return (
    <EventsContext.Provider
      value={{
        allEvents: events,
        upcomingEvents,
        pastEvents,
        nextEvent,
        expectedDate,
        loadError,
        albums,
        photos,
        ready,
        getEventById,
        getAlbumById: (albumId) => albums.find((album) => album.id === albumId),
        reloadEvents: loadEvents,
        addEvent,
        updateEvent,
        setEventCancelled,
        removeEvent,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  return useContext(EventsContext);
}
