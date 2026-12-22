import { createContext, useContext, useEffect, useRef, useState } from "react";
import { savedApi } from "../api";
import { useAuth } from "./AuthContext.jsx";
import { useEvents } from "./EventsContext.jsx";

const STORAGE_KEY = "b4:saved";
const SavedEventsContext = createContext(null);

function readSaved() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

// The hearts on event cards. They work signed out (kept in this browser), and
// once someone signs in they move to the account and follow them everywhere.
export function SavedEventsProvider({ children }) {
  const { user } = useAuth();
  const { allEvents, ready } = useEvents();
  const [saved, setSaved] = useState(readSaved);
  const syncedFor = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved]);

  useEffect(() => {
    if (!ready) return;

    if (!user) {
      // Signed out: their list is safe in the account, so clear it here in
      // case this is a shared computer.
      if (syncedFor.current) setSaved([]);
      syncedFor.current = null;
      return;
    }

    if (syncedFor.current === user.id) return;
    syncedFor.current = user.id;

    async function sync() {
      try {
        const serverIds = await savedApi.getSavedEventIds();
        const fromAccount = allEvents
          .filter((event) => serverIds.includes(event.serverId))
          .map((event) => event.id);

        const onlyHere = allEvents.filter(
          (event) => saved.includes(event.id) && !fromAccount.includes(event.id),
        );
        for (const event of onlyHere) await savedApi.saveEvent(event.serverId);

        setSaved([...fromAccount, ...onlyHere.map((event) => event.id)]);
      } catch (error) {
        console.error("Could not sync saved events:", error.message);
      }
    }

    sync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, ready]);

  function toggle(eventId) {
    const wasSaved = saved.includes(eventId);
    setSaved(wasSaved ? saved.filter((id) => id !== eventId) : [...saved, eventId]);

    const serverId = allEvents.find((event) => event.id === eventId)?.serverId;
    if (!user || !serverId) return;

    const request = wasSaved ? savedApi.unsaveEvent(serverId) : savedApi.saveEvent(serverId);
    request.catch((error) => console.error("Could not save that:", error.message));
  }

  function isSaved(eventId) {
    return saved.includes(eventId);
  }

  return (
    <SavedEventsContext.Provider value={{ saved, toggle, isSaved }}>
      {children}
    </SavedEventsContext.Provider>
  );
}

export function useSavedEvents() {
  return useContext(SavedEventsContext);
}
