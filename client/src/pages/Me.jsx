import { useState } from "react";
import { Link } from "react-router-dom";
import { authApi } from "../api";
import EventCard from "../components/EventCard.jsx";
import { HeartArt, MugArt, TicketArt } from "../components/ClayArt.jsx";
import DateChip from "../components/DateChip.jsx";
import NameBadge from "../components/NameBadge.jsx";
import PaymentPill from "../components/PaymentPill.jsx";
import { ServerLoader } from "../components/ServerLoader.jsx";
import { BusyButton, EmptyState, ErrorNote, Field, Heading } from "../components/ui.jsx";
import { ArrowRightIcon, CalendarPlusIcon, MapPinIcon } from "../components/icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { useRsvp } from "../context/RsvpContext.jsx";
import { useSavedEvents } from "../context/SavedEventsContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { dateParts, daysAway, googleCalendarUrl, mapsUrl, shortDate } from "../lib/format.js";

const longDate = (id) => {
  const { weekday, day, month } = dateParts(id);
  return `${weekday}, ${day} ${month}`;
};

const photoCount = (count) =>
  count === 0 ? "Say how it went" : count === 1 ? "1 photo" : `${count} photos`;

/* A seat they hold: a ticket with a torn edge and a coloured stub. */
function Ticket({ event, payment }) {
  const { day, month } = dateParts(event.id);

  return (
    <article className="clay clay-white grid rounded-[22px] p-3.5 sm:grid-cols-[1fr_auto]">
      <div className="flex flex-col gap-5 p-4 sm:p-5">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <PaymentPill status={payment} fee={event.entryFee} />
          </div>
          <h3 className="text-[27px] font-black leading-tight tracking-[-0.025em] sm:text-[32px]">
            {longDate(event.id)}
          </h3>
          <p className="mt-1.5 text-[16px] text-muted">
            11:00 AM at {event.location.shortName}, {daysAway(event.id)}
          </p>
        </div>

        {event.cancelled && <ErrorNote>This meetup has been cancelled.</ErrorNote>}
        {payment === "rejected" && !event.cancelled && (
          <ErrorNote>
            We couldn't match your payment. Open the meetup and send the
            screenshot again.
          </ErrorNote>
        )}

        <div className="flex flex-wrap gap-2.5">
          <Link to={`/events/${event.id}`} className="btn btn-sm btn-primary">
            {payment === "rejected" ? "Send payment again" : "Open"}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-white">
            <CalendarPlusIcon className="h-4 w-4" />
            Calendar
          </a>
          <a href={mapsUrl(event.location)} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-white">
            <MapPinIcon className="h-4 w-4" />
            Directions
          </a>
        </div>
      </div>

      <div className="clay-sm clay-peach hidden w-[170px] flex-col items-center justify-center rounded-[16px] border-l-[5px] border-dotted border-white sm:flex">
        <span className="font-display text-[20px] font-black">{month}</span>
        <span className="font-display text-[68px] font-black leading-[0.95] tracking-[-0.05em]">{day}</span>
      </div>
    </article>
  );
}

function NameForm() {
  const { user, updateName } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (!name.trim()) return setError("Your name can't be empty.");
    setBusy(true);
    setError("");
    try {
      await updateName(name.trim());
      toast("Name saved");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <h3 className="text-[21px] font-black tracking-[-0.02em]">Your name</h3>
      <Field label="Name on your badge" error={error}>
        <input
          className="clay-field"
          autoComplete="name"
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <BusyButton
        type="submit"
        busy={busy}
        disabled={name.trim() === user.name}
        className="btn-primary self-start"
      >
        Save name
      </BusyButton>
    </form>
  );
}

function PasswordForm() {
  const { user } = useAuth();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (next.length < 6) return setError("The new password needs at least 6 characters.");
    setBusy(true);
    setError("");
    try {
      await authApi.changePassword(current, next);
      setCurrent("");
      setNext("");
      toast("Password changed");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <h3 className="text-[21px] font-black tracking-[-0.02em]">Password</h3>
      {/* Lets password managers know which account this is for. */}
      <input type="hidden" autoComplete="username" value={user.email} readOnly />
      <Field label="Current password">
        <input
          type="password"
          autoComplete="current-password"
          className="clay-field"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
      </Field>
      <Field label="New password" hint="At least 6 characters">
        <input
          type="password"
          autoComplete="new-password"
          className="clay-field"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
      </Field>
      <ErrorNote>{error}</ErrorNote>
      <BusyButton type="submit" busy={busy} disabled={!current || !next} className="btn-primary self-start">
        Change password
      </BusyButton>
    </form>
  );
}

/** A member's own page: their seats, what they saved, where they've been. */
export default function Me() {
  const { user } = useAuth();
  const { allEvents, nextEvent, ready: eventsReady } = useEvents();
  const { rsvps, ready: rsvpsReady } = useRsvp();
  const { saved } = useSavedEvents();
  usePageTitle("My page");

  const mine = rsvps
    .map((rsvp) => ({
      event: allEvents.find((event) => event.id === rsvp.event_date),
      payment: rsvp.payment_status,
    }))
    .filter((row) => row.event);

  const seats = mine
    .filter((row) => !row.event.isPast)
    .sort((a, b) => a.event.id.localeCompare(b.event.id));
  const been = mine
    .filter((row) => row.event.isPast && !row.event.cancelled)
    .sort((a, b) => b.event.id.localeCompare(a.event.id));
  const savedEvents = allEvents.filter((event) => saved.includes(event.id) && !event.isPast);

  const loading = !eventsReady || !rsvpsReady;
  const firstSeat = seats.find((row) => !row.event.cancelled);

  return (
    <div className="mx-auto max-w-shell px-4 pb-10 pt-8 sm:px-6 md:px-10 md:pt-12">
      <header className="grid items-center gap-10 lg:grid-cols-[1fr_400px]">
        <div>
          <Heading as="h1">Hello, {user.name.split(" ")[0]}</Heading>
          <p className="mt-4 max-w-[520px] text-[17.5px] leading-[1.7] text-muted">
            {loading
              ? "Everything you have booked and saved, in one place."
              : firstSeat
                ? `You're in on ${longDate(firstSeat.event.id)}. See you ${daysAway(firstSeat.event.id)}.`
                : nextEvent
                  ? `The next meetup is ${longDate(nextEvent.id)}, and there's a chair with your name on it.`
                  : "You don't have a seat yet."}
          </p>

          <dl className="mt-8 grid max-w-[520px] grid-cols-3 gap-3 sm:gap-4">
            {[
              ["Seats held", seats.length, "clay-peach"],
              ["Meetups been to", been.length, "clay-mint"],
              ["Saved", savedEvents.length, "clay-rose"],
            ].map(([label, value, tone]) => (
              <div key={label} className={`clay flex flex-col-reverse justify-end rounded-[16px] p-4 sm:p-5 ${tone}`}>
                <dt className="mt-1 text-[13.5px] font-semibold leading-snug text-[#3c4668] sm:text-[15px]">{label}</dt>
                <dd className="font-display text-[34px] font-black leading-none">{loading ? "–" : value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hidden lg:block">
          <NameBadge
            name={user.name.split(" ")[0]}
            greeting="my name is"
            stub={firstSeat ? longDate(firstSeat.event.id) : "Every second Saturday"}
          />
        </div>
      </header>

      <section className="mt-16">
        <h2 className="mb-6 text-[28px] font-black tracking-[-0.02em] sm:text-[34px]">Your seats</h2>
        {loading ? (
          <ServerLoader message="Getting your seats" />
        ) : seats.length > 0 ? (
          <div className="grid gap-6 xl:grid-cols-2">
            {seats.map(({ event, payment }) => (
              <Ticket key={event.id} event={event} payment={payment} />
            ))}
          </div>
        ) : (
          <EmptyState
            art={TicketArt}
            title="No seats yet"
            action={
              <Link to={nextEvent ? `/events/${nextEvent.id}` : "/events"} className="btn btn-primary">
                {nextEvent ? `Reserve for ${shortDate(nextEvent.id)}` : "See the events"}
              </Link>
            }
          >
            Reserve one and your ticket shows up here, with directions and your
            payment status.
          </EmptyState>
        )}
      </section>

      <section id="saved" className="mt-16 scroll-mt-28">
        <h2 className="mb-6 text-[28px] font-black tracking-[-0.02em] sm:text-[34px]">Saved for later</h2>
        {savedEvents.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="clay clay-white flex items-center gap-5 rounded-card p-5 sm:p-6">
            <HeartArt className="w-[70px] shrink-0" />
            <p className="text-[16.5px] leading-relaxed text-muted">
              Tap the heart on any upcoming meetup and it waits for you here.
            </p>
          </div>
        )}
      </section>

      <section className="mt-16">
        <h2 className="mb-6 text-[28px] font-black tracking-[-0.02em] sm:text-[34px]">Where you've been</h2>
        {been.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {been.map(({ event }) => (
              <li key={event.id}>
                <Link to={`/events/${event.id}`} className="clay clay-white clay-press flex items-center gap-4 rounded-card p-4 pr-6">
                  <DateChip date={event.id} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[17px] font-black">{shortDate(event.id)}</span>
                    <span className="block text-[14.5px] text-muted">
                      {photoCount(event.gallery.length)}
                    </span>
                  </span>
                  <ArrowRightIcon className="h-5 w-5 shrink-0 text-accent" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="clay clay-white flex items-center gap-5 rounded-card p-5 sm:p-6">
            <MugArt className="w-[70px] shrink-0" />
            <p className="text-[16.5px] leading-relaxed text-muted">
              Your meetups collect here once you've been to one.
            </p>
          </div>
        )}
      </section>

      <section className="mt-16">
        <h2 className="mb-6 text-[28px] font-black tracking-[-0.02em] sm:text-[34px]">Your account</h2>
        <div className="clay clay-white grid gap-10 rounded-[22px] p-6 sm:rounded-panel sm:p-9 md:grid-cols-2">
          <NameForm />
          <PasswordForm />
        </div>
      </section>
    </div>
  );
}
