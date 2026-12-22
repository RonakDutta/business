import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AdminHeader, SearchBox, Tabs } from "../../components/admin.jsx";
import AvatarStack from "../../components/AvatarStack.jsx";
import { CalendarArt } from "../../components/ClayArt.jsx";
import DateChip from "../../components/DateChip.jsx";
import { ServerLoader } from "../../components/ServerLoader.jsx";
import { ConfirmDialog, EmptyState, ErrorNote, Pill } from "../../components/ui.jsx";
import { BanIcon, PencilIcon, PlusIcon, TrashIcon, UndoIcon } from "../../components/icons.jsx";
import { useEvents } from "../../context/EventsContext.jsx";
import { useSite } from "../../context/SiteContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { usePageTitle } from "../../hooks/usePageTitle.js";
import { priceLabel, shortDate } from "../../lib/format.js";

const STATUS = {
  upcoming: { label: "Upcoming", tone: "blue" },
  past: { label: "Held", tone: "grey" },
  cancelled: { label: "Cancelled", tone: "red" },
};

const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Held" },
  { id: "cancelled", label: "Cancelled" },
  { id: "all", label: "All" },
];

function Row({ event, onCancel, onRestore, onDelete }) {
  const { label, tone } = STATUS[event.status];
  const round = "btn btn-white h-11 w-11 p-0";
  const date = shortDate(event.id);

  return (
    <li className="clay clay-white grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 rounded-card p-4 md:grid-cols-[auto_minmax(0,1fr)_auto_auto] md:gap-x-6">
      <DateChip date={event.id} cancelled={event.cancelled} />

      <div className="min-w-0">
        <Link
          to={`/admin/events/${event.id}`}
          className="font-display text-[18px] font-black leading-snug hover:text-accent"
        >
          {date}
        </Link>
        <p className="truncate text-[14.5px] text-muted">{event.title}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Pill tone={tone}>{label}</Pill>
          <Pill tone="grey">{priceLabel(event.entryFee)}</Pill>
          {event.autoCreated && !event.isPast && <Pill tone="grey">Added automatically</Pill>}
        </div>
      </div>

      {/* One row on a phone, two columns of their own on a wider screen. */}
      <div className="col-span-2 flex items-center justify-between gap-3 md:contents">
        <div className="flex items-center gap-2 sm:gap-3">
          <AvatarStack people={event.attendees} total={event.attendeeCount} max={3} size={32} />
          <span className="whitespace-nowrap text-[15px] font-semibold text-muted">
            {event.attendeeCount} {event.isPast ? "came" : "going"}
          </span>
        </div>

        <div className="flex justify-end gap-1.5 sm:gap-2.5">
          <Link to={`/admin/events/${event.id}`} aria-label={`Edit ${date}`} title="Edit" className={round}>
            <PencilIcon className="h-[18px] w-[18px] text-accent" />
          </Link>
          {event.cancelled ? (
            <button type="button" onClick={onRestore} aria-label={`Put ${date} back on`} title="Put back on" className={round}>
              <UndoIcon className="h-[18px] w-[18px]" />
            </button>
          ) : (
            !event.isPast && (
              <button type="button" onClick={onCancel} aria-label={`Cancel ${date}`} title="Cancel" className={round}>
                <BanIcon className="h-[18px] w-[18px]" />
              </button>
            )
          )}
          <button type="button" onClick={onDelete} aria-label={`Delete ${date}`} title="Delete" className={round}>
            <TrashIcon className="h-[18px] w-[18px] text-[#b3234b]" />
          </button>
        </div>
      </div>
    </li>
  );
}

export default function Meetups() {
  const { allEvents, ready, loadError, setEventCancelled, removeEvent } = useEvents();
  const { settings } = useSite();
  const toast = useToast();
  usePageTitle("Meetups");

  const [params, setParams] = useSearchParams();
  const show = TABS.some((tab) => tab.id === params.get("show")) ? params.get("show") : "upcoming";
  const [query, setQuery] = useState("");
  const [asking, setAsking] = useState(null); // { type: "cancel" | "delete", event }
  const [busy, setBusy] = useState(false);

  const matches = (event, id) => id === "all" || event.status === id;
  const text = query.trim().toLowerCase();
  const rows = allEvents
    .filter((event) => matches(event, show))
    .filter((event) => `${event.title} ${event.id} ${shortDate(event.id)}`.toLowerCase().includes(text))
    .sort((a, b) => (show === "upcoming" ? a.id.localeCompare(b.id) : b.id.localeCompare(a.id)));

  function report(result, message) {
    if (result.ok) toast(message);
    else toast(result.error, "error");
  }

  async function confirm() {
    const { type, event } = asking;
    setBusy(true);
    if (type === "cancel") report(await setEventCancelled(event.id, true), "Meetup cancelled");
    else report(await removeEvent(event.id), "Meetup deleted");
    setBusy(false);
    setAsking(null);
  }

  return (
    <>
      <AdminHeader
        title="Meetups"
        action={
          <Link to="/admin/events/new" className="btn btn-primary">
            <PlusIcon className="h-4 w-4" />
            Add a meetup
          </Link>
        }
      >
        {settings.autoSchedule
          ? `The next ${settings.editionsAhead} Saturdays are added for you. Cancel, move or delete any of them.`
          : "Automatic scheduling is off, so dates only appear when you add them."}
      </AdminHeader>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Tabs
          value={show}
          onChange={(id) => setParams(id === "upcoming" ? {} : { show: id }, { replace: true })}
          options={TABS.map((tab) => ({
            ...tab,
            count: allEvents.filter((event) => matches(event, tab.id)).length,
          }))}
        />
        <SearchBox value={query} onChange={setQuery} label="Search by title or date" />
      </div>

      <ErrorNote className="mb-5">{loadError}</ErrorNote>

      {!ready ? (
        <ServerLoader />
      ) : rows.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {rows.map((event) => (
            <Row
              key={event.id}
              event={event}
              onCancel={() => setAsking({ type: "cancel", event })}
              onDelete={() => setAsking({ type: "delete", event })}
              onRestore={async () =>
                report(await setEventCancelled(event.id, false), "Meetup is back on")
              }
            />
          ))}
        </ul>
      ) : (
        <EmptyState art={CalendarArt} title={text ? "No meetup matches that" : "Nothing here"}>
          {text ? "Try the date, like 2 Jan." : "Meetups show up here as they're added."}
        </EmptyState>
      )}

      {asking && (
        <ConfirmDialog
          title={
            asking.type === "cancel"
              ? `Cancel ${shortDate(asking.event.id)}?`
              : `Delete ${shortDate(asking.event.id)}?`
          }
          confirmLabel={asking.type === "cancel" ? "Cancel the meetup" : "Delete for good"}
          danger
          busy={busy}
          onConfirm={confirm}
          onClose={() => setAsking(null)}
        >
          {asking.type === "cancel"
            ? "It stays on the site marked as cancelled, so people who reserved can see it's off. You can put it back on later."
            : `This removes the page, ${
                asking.event.attendeeCount > 0 ? `the ${asking.event.attendeeCount} people on its list, ` : ""
              }its photos and its comments. It can't be undone.${
                asking.event.isPast ? "" : " If people have reserved, cancelling is kinder."
              }`}
        </ConfirmDialog>
      )}
    </>
  );
}
