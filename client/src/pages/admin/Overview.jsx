import { Link, useOutletContext } from "react-router-dom";
import { AdminHeader, Panel } from "../../components/admin.jsx";
import AvatarStack from "../../components/AvatarStack.jsx";
import { CalendarArt, CoinArt, EnvelopeArt, PeopleArt, TicketArt } from "../../components/ClayArt.jsx";
import { ServerLoader } from "../../components/ServerLoader.jsx";
import TurnoutChart from "../../components/TurnoutChart.jsx";
import { ErrorNote } from "../../components/ui.jsx";
import { ArrowRightIcon, PencilIcon, PlusIcon } from "../../components/icons.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useEvents } from "../../context/EventsContext.jsx";
import { useSite } from "../../context/SiteContext.jsx";
import { usePageTitle } from "../../hooks/usePageTitle.js";
import { dateParts, daysAway, priceLabel } from "../../lib/format.js";

function NextMeetup({ event }) {
  const { settings } = useSite();

  if (!event) {
    return (
      <div className="clay-blue flex flex-col items-start gap-5 rounded-[24px] p-7 sm:flex-row sm:items-center sm:p-9">
        <CalendarArt className="w-[96px] shrink-0" />
        <div>
          <h2 className="text-[28px] font-black tracking-[-0.02em]">Nothing on the calendar</h2>
          <p className="mt-1.5 max-w-[440px] text-[16px] leading-relaxed text-white/90">
            {settings.autoSchedule
              ? "Add the next Saturday so people can reserve."
              : "Automatic scheduling is off. Add a date, or turn it on in Settings."}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/admin/events/new" className="btn btn-white">
              <PlusIcon className="h-4 w-4" />
              Add a meetup
            </Link>
            <Link to="/admin/settings" className="btn btn-white">Settings</Link>
          </div>
        </div>
      </div>
    );
  }

  const { weekday, day, month } = dateParts(event.id);
  return (
    <div className="clay-blue grid items-center gap-7 rounded-[24px] p-7 sm:grid-cols-[1fr_auto] sm:p-9">
      <div>
        <p className="text-[16px] font-semibold text-white/90">Next meetup, {daysAway(event.id)}</p>
        <h2 className="mt-1 text-[34px] font-black leading-[1.08] tracking-[-0.03em] sm:text-[44px]">
          {weekday}, {day} {month}
        </h2>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <AvatarStack people={event.attendees} total={event.attendeeCount} max={5} size={36} />
          <span className="text-[16px] font-semibold">
            {event.attendeeCount} going, {priceLabel(event.entryFee)} entry
          </span>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to={`/admin/events/${event.id}`} className="btn btn-white">
            <PencilIcon className="h-4 w-4" />
            Edit and door list
          </Link>
          <Link to={`/events/${event.id}`} className="btn btn-white">
            Public page
          </Link>
        </div>
      </div>
      <CalendarArt day={day} month={month} className="hidden w-[130px] sm:block" />
    </div>
  );
}

function Stat({ to, tone, Art, value, label, note }) {
  return (
    <Link to={to} className={`clay clay-press flex items-center gap-4 rounded-card p-5 ${tone}`}>
      <Art className="w-[52px] shrink-0" />
      <span className="min-w-0">
        <span className="block font-display text-[32px] font-black leading-none tracking-[-0.02em]">{value}</span>
        <span className="mt-1.5 block text-[15px] font-semibold leading-snug">{label}</span>
        {note && <span className="block text-[13.5px] leading-snug text-[#3c4668]">{note}</span>}
      </span>
    </Link>
  );
}

export default function Overview() {
  const { user } = useAuth();
  const { overview, overviewError } = useOutletContext();
  const { nextEvent, pastEvents, ready } = useEvents();
  usePageTitle("Organiser console");

  const counted = pastEvents.filter((event) => event.attendeeCount > 0);
  const total = counted.reduce((sum, event) => sum + event.attendeeCount, 0);
  const average = counted.length ? Math.round(total / counted.length) : null;
  const number = (key) => (overview ? overview[key].toLocaleString("en-IN") : "–");

  if (!ready) return <ServerLoader />;

  return (
    <>
      <AdminHeader
        title={`Hello, ${user.name.split(" ")[0]}`}
        action={
          <Link to="/admin/events/new" className="btn btn-primary">
            <PlusIcon className="h-4 w-4" />
            Add a meetup
          </Link>
        }
      />

      <ErrorNote className="mb-6">{overviewError}</ErrorNote>

      <NextMeetup event={nextEvent} />

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          to="/admin/payments"
          tone="clay-butter"
          Art={CoinArt}
          value={number("pendingPayments")}
          label="payments to check"
          note={overview && `₹${number("verifiedAmount")} verified so far`}
        />
        <Stat
          to="/admin/messages"
          tone="clay-rose"
          Art={EnvelopeArt}
          value={number("openMessages")}
          label="messages to answer"
          note={overview && `${number("subscribers")} on the mailing list`}
        />
        <Stat
          to="/admin/members"
          tone="clay-mint"
          Art={PeopleArt}
          value={number("members")}
          label="members"
          note={overview && `${number("newMembers")} joined in the last 30 days`}
        />
        <Stat
          to="/admin/events"
          tone="clay-lilac"
          Art={TicketArt}
          value={average ?? "–"}
          label="people on average"
          note={`${pastEvents.length} meetups held`}
        />
      </div>

      <Panel
        title="Turnout"
        note="How many people came to each of the last meetups."
        className="mt-6"
        action={
          <Link to="/admin/events?show=past" className="btn btn-sm btn-white">
            See them as a list
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      >
        {counted.length > 0 ? (
          <TurnoutChart events={pastEvents} />
        ) : (
          <p className="text-[16px] text-muted">
            This fills in once you've recorded how many people came to a meetup.
          </p>
        )}
      </Panel>
    </>
  );
}
