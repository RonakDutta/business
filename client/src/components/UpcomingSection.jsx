import { Link } from "react-router-dom";
import AvatarStack from "./AvatarStack.jsx";
import { CalendarArt } from "./ClayArt.jsx";
import Countdown from "./Countdown.jsx";
import CoverImage from "./CoverImage.jsx";
import DateChip from "./DateChip.jsx";
import { ServerLoader } from "./ServerLoader.jsx";
import { Heading, Pill } from "./ui.jsx";
import { ArrowRightIcon, CheckIcon, ClockIcon, MapPinIcon, TicketIcon } from "./icons.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { useRsvp } from "../context/RsvpContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { dateParts, daysAway, priceLabel } from "../lib/format.js";

const longDate = (id) => {
  const { weekday, day, month } = dateParts(id);
  return `${weekday}, ${day} ${month}`;
};

function Fact({ Icon, children }) {
  return (
    <li className="flex items-center gap-3">
      <span className="clay-sm clay-sky grid h-11 w-11 shrink-0 place-items-center rounded-[12px] text-accent">
        <Icon className="h-5 w-5" />
      </span>
      <span className="text-[16px] font-semibold text-ink">{children}</span>
    </li>
  );
}

function NextMeetup({ event }) {
  const { isGoing } = useRsvp();
  const going = isGoing(event.id);

  return (
    <article className="clay clay-white grid gap-7 rounded-[22px] p-4 sm:rounded-panel sm:p-5 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
      <div className="relative min-h-[240px] sm:min-h-[340px]">
        <CoverImage
          src={event.image}
          className="absolute inset-0 h-full w-full rounded-[16px] sm:rounded-[20px]"
        />
        {going && (
          <Pill tone="green" className="absolute right-4 top-4 px-4 py-2 text-[14px]">
            <CheckIcon className="h-4 w-4" />
            You're going
          </Pill>
        )}
      </div>

      <div className="flex flex-col justify-center gap-6 px-2 pb-3 sm:px-4 lg:py-5 lg:pl-0">
        <div>
          <h3 className="text-[32px] font-black leading-[1.08] tracking-[-0.025em] sm:text-[42px]">
            {longDate(event.id)}
          </h3>
          <p className="mt-2 text-[16px] text-muted">{event.title}</p>
        </div>

        <Countdown to={event.startsAt} />

        <ul className="flex flex-col gap-3">
          <Fact Icon={ClockIcon}>11:00 AM to 1:00 PM</Fact>
          <Fact Icon={MapPinIcon}>{event.location.name}</Fact>
          <Fact Icon={TicketIcon}>{priceLabel(event.entryFee)}</Fact>
        </ul>

        {event.attendeeCount > 0 && (
          <div className="flex items-center gap-3">
            <AvatarStack people={event.attendees} total={event.attendeeCount} size={36} />
            <span className="text-[15px] font-semibold text-muted">
              {event.attendeeCount} going
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Link to={`/events/${event.id}`} className="btn btn-lg btn-primary">
            {going ? "See your seat" : "Reserve my seat"}
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
          <Link to="/guidelines" className="btn btn-lg btn-white">
            Guidelines
          </Link>
        </div>
      </div>
    </article>
  );
}

function LaterMeetup({ event, tone }) {
  return (
    <Link
      to={`/events/${event.id}`}
      className={`clay clay-press flex items-center gap-4 rounded-card p-4 pr-6 ${tone}`}
    >
      <DateChip date={event.id} cancelled={event.cancelled} />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[18px] font-black leading-snug">
          {longDate(event.id)}
        </span>
        <span className="block text-[14.5px] text-muted">
          {event.cancelled ? "Cancelled" : `${daysAway(event.id)}, ${event.location.shortName}`}
        </span>
      </span>
      <ArrowRightIcon className="h-5 w-5 shrink-0 text-accent" />
    </Link>
  );
}

/* If no dates have been put up yet, the fortnight still says when the next
   one falls, so nobody lands on an empty page. */
function ExpectedMeetup({ date }) {
  const { venue } = useSite();
  const { day, month } = date ? dateParts(date) : {};

  return (
    <div className="clay clay-white flex flex-col items-center gap-6 rounded-panel p-8 text-center sm:flex-row sm:gap-10 sm:p-12 sm:text-left">
      <CalendarArt day={day} month={month} className="w-[170px] shrink-0" />
      <div>
        <h3 className="text-[30px] font-black leading-[1.1] tracking-[-0.025em] sm:text-[38px]">
          {date ? longDate(date) : "Every second Saturday"}
        </h3>
        <p className="mt-3 max-w-[480px] text-[16.5px] leading-[1.7] text-muted">
          We meet every second Saturday, 11:00 AM to 1:00 PM at {venue.shortName}.
          Booking for this one isn't open yet.
        </p>
        <Link to="/events" className="btn btn-primary mt-6">
          Look at past meetups
        </Link>
      </div>
    </div>
  );
}

export default function UpcomingSection() {
  const { ready, upcomingEvents, nextEvent, expectedDate } = useEvents();
  const later = upcomingEvents.filter((event) => event.id !== nextEvent?.id).slice(0, 2);

  return (
    <section id="events" className="px-3 py-14 sm:px-6 md:px-10 md:py-20">
      <div className="mx-auto max-w-shell">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 px-2 sm:px-0 md:mb-10">
          <Heading>Next Saturday in the room</Heading>
          <Link to="/events" className="btn btn-white">
            All events
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {!ready ? (
          <ServerLoader message="Getting the next date" />
        ) : nextEvent ? (
          <NextMeetup event={nextEvent} />
        ) : (
          <ExpectedMeetup date={expectedDate} />
        )}

        {ready && later.length > 0 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {later.map((event, index) => (
              <LaterMeetup key={event.id} event={event} tone={index ? "clay-lilac" : "clay-peach"} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
