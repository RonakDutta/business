import { Link } from "react-router-dom";
import { useSavedEvents } from "../context/SavedEventsContext.jsx";
import { useRsvp } from "../context/RsvpContext.jsx";
import { useShare } from "../hooks/useShare.js";
import AvatarStack from "./AvatarStack.jsx";
import CoverImage from "./CoverImage.jsx";
import DateChip from "./DateChip.jsx";
import { Pill } from "./ui.jsx";
import { CheckIcon, ClockIcon, HeartIcon, MapPinIcon, ShareIcon } from "./icons.jsx";
import { priceLabel, shortDate } from "../lib/format.js";

/** One meetup in a grid, upcoming or past. */
export default function EventCard({ event }) {
  const { isSaved, toggle } = useSavedEvents();
  const { isGoing } = useRsvp();
  const { share, shared } = useShare(event);

  const { cancelled, isPast } = event;
  const saved = isSaved(event.id);
  const going = isGoing(event.id);
  const open = !isPast && !cancelled;
  const to = `/events/${event.id}`;
  const roundButton = "btn btn-white h-11 w-11 p-0";

  return (
    <article data-stagger className="reveal h-full">
      <div className="clay clay-white clay-press group flex h-full flex-col rounded-card p-3">
        {/* The link covers the photo; the buttons sit above it. */}
        <div className="relative h-[200px] shrink-0 overflow-hidden rounded-[14px]">
          <CoverImage
            src={event.image}
            className="h-full w-full transition-[scale] duration-[600ms] ease-smooth group-hover:scale-[1.05]"
          />
          <Link to={to} className="absolute inset-0" aria-label={`${event.title}, ${shortDate(event.id)}`} />

          <DateChip date={event.id} cancelled={cancelled} className="pointer-events-none absolute left-3 top-3" />

          <div className="absolute right-3 top-3 flex gap-2">
            <button
              type="button"
              onClick={() => toggle(event.id)}
              aria-pressed={saved}
              aria-label={saved ? "Remove from saved" : "Save this event"}
              title={saved ? "Saved" : "Save this event"}
              className={`${roundButton} ${saved ? "text-[#e03a63]" : "text-subtle"}`}
            >
              <HeartIcon filled={saved} className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={share}
              aria-label="Share this event"
              title={shared ? "Link copied" : "Share this event"}
              className={`${roundButton} text-subtle`}
            >
              {shared ? <CheckIcon className="h-5 w-5 text-accent" /> : <ShareIcon className="h-5 w-5" />}
            </button>
          </div>
          <span role="status" className="sr-only">{shared ? "Link copied" : ""}</span>

          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-between gap-2">
            <Pill tone={cancelled ? "red" : "grey"}>
              {cancelled ? "Cancelled" : priceLabel(event.entryFee)}
            </Pill>
            {going && !cancelled && (
              <Pill tone="green">
                <CheckIcon className="h-3.5 w-3.5" />
                {isPast ? "You went" : "Going"}
              </Pill>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col px-3 pb-2 pt-5">
          <Link
            to={to}
            className="line-clamp-2 font-display text-[19px] font-black leading-snug tracking-[-0.01em] hover:text-accent"
          >
            {event.title}
          </Link>

          <div className="mt-3 flex flex-col gap-2 text-[14.5px] text-muted">
            <span className="flex items-center gap-2.5">
              <ClockIcon className="h-[18px] w-[18px] shrink-0 text-accent" />
              {event.date}
            </span>
            <span className="flex items-center gap-2.5">
              <MapPinIcon className="h-[18px] w-[18px] shrink-0 text-accent" />
              <span className="truncate">{event.location.shortName}</span>
            </span>
          </div>

          <div className="mb-5 mt-4 flex min-h-[34px] items-center gap-3">
            <AvatarStack people={event.attendees} total={event.attendeeCount} size={34} />
            <span className="text-[14px] font-semibold text-muted">
              {event.attendeeCount > 0
                ? `${event.attendeeCount} ${isPast ? "came" : "going"}`
                : open && "Be the first"}
            </span>
          </div>

          <Link to={to} className={`btn mt-auto ${open && !going ? "btn-primary" : "btn-white"}`}>
            {open ? (going ? "See your seat" : "Reserve my seat") : "See details"}
          </Link>
        </div>
      </div>
    </article>
  );
}
