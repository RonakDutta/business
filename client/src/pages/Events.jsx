import { useSearchParams } from "react-router-dom";
import EventCard from "../components/EventCard.jsx";
import { CalendarArt, CameraArt, HeartArt } from "../components/ClayArt.jsx";
import { EventCardSkeleton } from "../components/ServerLoader.jsx";
import { EmptyState, PageHeader } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { useSavedEvents } from "../context/SavedEventsContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { dateParts } from "../lib/format.js";

const TABS = ["upcoming", "past", "saved"];

export default function Events() {
  const { user } = useAuth();
  const { saved } = useSavedEvents();
  const { upcomingEvents, pastEvents, expectedDate, loadError, ready, reloadEvents } = useEvents();
  usePageTitle("Events");

  /* The tab lives in the URL so "Saved events" in the account menu can link
     straight to it, and so a shared link opens where the sender was. */
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get("tab")) ? params.get("tab") : "upcoming";
  const setTab = (id) => setParams(id === "upcoming" ? {} : { tab: id }, { replace: true });

  const lists = {
    upcoming: upcomingEvents,
    past: pastEvents,
    saved: [...upcomingEvents, ...pastEvents].filter((event) => saved.includes(event.id)),
  };
  const events = lists[tab];

  const next = expectedDate && dateParts(expectedDate);
  const empty = {
    upcoming: {
      art: CalendarArt,
      title: next ? `Next up: ${next.weekday}, ${next.day} ${next.month}` : "No dates up yet",
      body: "We meet every second Saturday. Booking for the next one isn't open yet, so check back in a few days.",
    },
    past: {
      art: CameraArt,
      title: "No archive yet",
      body: "Once a meetup has been and gone it shows up here with its photos.",
    },
    saved: {
      art: HeartArt,
      title: "Nothing saved yet",
      body: user
        ? "Tap the heart on any event to keep it here."
        : "Tap the heart on any event to keep it here. Sign in and your saves follow you to every device.",
    },
  }[tab];

  return (
    <section className="mx-auto max-w-shell px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pt-10">
      <PageHeader title="Events" art={CalendarArt}>
        Everything on the calendar and every meetup we've run. Every second
        Saturday, 11 to 1.
      </PageHeader>

      <div className="clay-track mb-8 mt-9 flex sm:inline-flex">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-3 font-display text-[15.5px] font-extrabold capitalize transition-colors duration-200 sm:flex-none sm:px-6 ${
              tab === id ? "clay-sm clay-white text-accent" : "text-muted hover:text-ink"
            }`}
          >
            {id}
            {ready && lists[id].length > 0 && (
              <span className="text-[13.5px] tabular-nums opacity-80">{lists[id].length}</span>
            )}
          </button>
        ))}
      </div>

      {!ready ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <EventCardSkeleton />
          <EventCardSkeleton />
          <EventCardSkeleton />
        </div>
      ) : events.length > 0 ? (
        <div key={tab} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          art={CalendarArt}
          title="The events didn't load"
          action={
            <button type="button" onClick={reloadEvents} className="btn btn-primary">
              Try again
            </button>
          }
        >
          {loadError}
        </EmptyState>
      ) : (
        <EmptyState
          art={empty.art}
          title={empty.title}
          action={
            tab === "saved" && (
              <button type="button" onClick={() => setTab("upcoming")} className="btn btn-primary">
                See what's coming up
              </button>
            )
          }
        >
          {empty.body}
        </EmptyState>
      )}
    </section>
  );
}
