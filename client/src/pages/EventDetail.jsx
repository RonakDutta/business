import { useParams } from "react-router-dom";
import Avatar from "../components/Avatar.jsx";
import AttendeeList from "../components/AttendeeList.jsx";
import BackLink from "../components/BackLink.jsx";
import Countdown from "../components/Countdown.jsx";
import CoverImage from "../components/CoverImage.jsx";
import EventActionBar from "../components/EventActionBar.jsx";
import EventComments from "../components/EventComments.jsx";
import MapEmbed from "../components/MapEmbed.jsx";
import MetroRoute from "../components/MetroRoute.jsx";
import { ServerLoader } from "../components/ServerLoader.jsx";
import { EmptyState, Pill } from "../components/ui.jsx";
import { CalendarArt } from "../components/ClayArt.jsx";
import { CalendarPlusIcon, ClockIcon, MapPinIcon, TicketIcon } from "../components/icons.jsx";
import NotFound from "./NotFound.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { dateParts, googleCalendarUrl, priceLabel, shortDate } from "../lib/format.js";

function Fact({ Icon, tone, title, children }) {
  return (
    <div className={`clay flex items-center gap-4 rounded-card p-5 sm:p-6 ${tone}`}>
      <span className="clay-sm clay-white grid h-13 w-13 shrink-0 place-items-center rounded-[13px] text-accent">
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-[18px] font-black leading-snug">{title}</p>
        <p className="mt-0.5 text-[14.5px] leading-snug text-[#3c4668]">{children}</p>
      </div>
    </div>
  );
}

function Block({ title, children }) {
  return (
    <section className="reveal">
      <div className="clay clay-white rounded-[22px] p-6 sm:rounded-panel sm:p-9">
        <h2 className="mb-5 text-[25px] font-black tracking-[-0.02em] sm:text-[30px]">{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default function EventDetail() {
  const { id } = useParams();
  const { getEventById, ready, loadError, reloadEvents } = useEvents();
  const { host, settings } = useSite();
  const event = getEventById(id);
  usePageTitle(event ? shortDate(event.id) : "Meetup");

  if (!event && !ready) {
    return (
      <div className="mx-auto max-w-shell px-4 pt-10 sm:px-6 md:px-10">
        <ServerLoader message="Getting the details" />
      </div>
    );
  }
  if (!event && loadError) {
    return (
      <div className="mx-auto max-w-shell px-4 pt-10 sm:px-6 md:px-10">
        <EmptyState
          art={CalendarArt}
          title="This page didn't load"
          action={
            <button type="button" onClick={reloadEvents} className="btn btn-primary">
              Try again
            </button>
          }
        >
          {loadError}
        </EmptyState>
      </div>
    );
  }
  if (!event) return <NotFound />;

  const { isPast, cancelled, location } = event;
  const { weekday, day, month, year } = dateParts(event.id);

  return (
    <>
      <article className="mx-auto max-w-shell px-4 pb-28 pt-6 sm:px-6 md:px-10 md:pt-10">
        <BackLink to={-1}>Back</BackLink>

        <header className="clay clay-white mt-5 grid gap-6 rounded-[22px] p-4 sm:rounded-panel sm:p-5 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
          <CoverImage
            src={event.image}
            loading="eager"
            className="h-[230px] rounded-[16px] sm:h-[360px] sm:rounded-[20px] lg:h-[440px]"
          />

          <div className="flex flex-col justify-center px-2 pb-4 sm:px-4 lg:py-6 lg:pl-0">
            {(cancelled || isPast) && (
              <Pill tone={cancelled ? "red" : "grey"} className="mb-4">
                {cancelled ? "Cancelled" : "This one has been"}
              </Pill>
            )}
            <h1 className="text-balance text-[36px] font-black leading-[1.06] tracking-[-0.03em] sm:text-[50px]">
              {weekday}, {day} {month} {isPast && year}
            </h1>
            <p className="mt-3 text-[17.5px] leading-relaxed text-muted">{event.title}</p>

            <div className="mt-6 flex items-center gap-3">
              <Avatar person={host} size={46} />
              <p className="text-[15.5px]">
                Hosted by <b className="font-display font-black">{host.name}</b>
              </p>
            </div>

            {!isPast && !cancelled && (
              <div className="mt-7">
                <Countdown to={event.startsAt} />
              </div>
            )}
          </div>
        </header>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Fact Icon={ClockIcon} tone="clay-sky" title="11:00 AM to 1:00 PM">
            {isPast || cancelled ? (
              "Every second Saturday"
            ) : (
              <a
                href={googleCalendarUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"
              >
                <CalendarPlusIcon className="h-4 w-4" />
                Add to Google Calendar
              </a>
            )}
          </Fact>
          <Fact Icon={MapPinIcon} tone="clay-rose" title={location.shortName}>
            {location.address}
          </Fact>
          <Fact Icon={TicketIcon} tone="clay-butter" title={`${priceLabel(event.entryFee)} entry`}>
            {event.entryFee === 0
              ? "Nothing to pay for this one"
              : settings.upiId
                ? "Paid by UPI when you reserve"
                : "Paid at the door"}
          </Fact>
        </div>

        <div className="mt-6 flex flex-col gap-6">
          <Block title="What happens">
            <div className="flex max-w-[68ch] flex-col gap-4">
              {event.description.map((paragraph) => (
                <p key={paragraph} className="text-[17px] leading-[1.75] text-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          </Block>

          <Block title={isPast ? "Who came" : "Who's coming"}>
            <AttendeeList
              attendees={event.attendees}
              total={event.attendeeCount}
              past={isPast}
              host={host}
            />
          </Block>

          {isPast && !cancelled && (
            <Block title="How it went">
              <EventComments event={event} />
            </Block>
          )}

          {!isPast && (
            <Block title="Getting there">
              <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
                <div>
                  <MetroRoute metro={location.metro} />
                  {location.gate && (
                    <p className="mt-6 text-[16.5px] leading-relaxed">
                      Come in through <b>{location.gate}</b>.
                    </p>
                  )}
                  {event.helpline && (
                    <p className="mt-2 text-[15.5px] leading-relaxed text-muted">
                      Lost on the day? Call{" "}
                      <a href={`tel:${event.helpline}`} className="font-bold text-accent-deep underline underline-offset-4">
                        {event.helpline}
                      </a>
                      , for directions only.
                    </p>
                  )}
                </div>
                <MapEmbed location={location} className="min-h-[320px]" />
              </div>
            </Block>
          )}
        </div>
      </article>

      <EventActionBar event={event} />
    </>
  );
}
