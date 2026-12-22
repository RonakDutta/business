import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { eventsApi } from "../../api";
import { AdminHeader, Panel } from "../../components/admin.jsx";
import Avatar from "../../components/Avatar.jsx";
import BackLink from "../../components/BackLink.jsx";
import { CalendarArt } from "../../components/ClayArt.jsx";
import CoverImage from "../../components/CoverImage.jsx";
import ImagePicker from "../../components/ImagePicker.jsx";
import PaymentPill from "../../components/PaymentPill.jsx";
import { ServerLoader } from "../../components/ServerLoader.jsx";
import { BusyButton, EmptyState, ErrorNote, Field, Switch } from "../../components/ui.jsx";
import { ArrowUpRightIcon, CloseIcon } from "../../components/icons.jsx";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "../../data/events.js";
import { useEvents } from "../../context/EventsContext.jsx";
import { useSite } from "../../context/SiteContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useLoad } from "../../hooks/useLoad.js";
import { usePageTitle } from "../../hooks/usePageTitle.js";
import { downloadCsv } from "../../lib/csv.js";
import { dateParts, shortDate } from "../../lib/format.js";

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);

/* Waits for the meetup to load before showing the form, so a refresh can never
   open it blank and save over what was there. */
export default function EventForm() {
  const { id } = useParams();
  const { getEventById, ready } = useEvents();
  const event = id ? getEventById(id) : null;
  usePageTitle(event ? shortDate(event.id) : "Add a meetup");

  if (id && !event) {
    if (!ready) return <ServerLoader />;
    return (
      <EmptyState
        art={CalendarArt}
        title="No meetup on that date"
        action={
          <Link to="/admin/events" className="btn btn-primary">
            All meetups
          </Link>
        }
      />
    );
  }

  return <Form key={id || "new"} event={event} />;
}

function Form({ event }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { settings } = useSite();
  const { addEvent, updateEvent } = useEvents();

  // What it was when the page opened, to tell what has been changed.
  const [before] = useState(event);
  const [form, setForm] = useState(() => ({
    date: event?.id ?? "",
    title: event?.title ?? "",
    entryFee: event ? String(event.entryFee) : null,
    attendeeCount: String(event?.attendeeCount ?? 0),
    image: event?.ownImage ?? "",
    description: (event?.description ?? DEFAULT_DESCRIPTION).join("\n\n"),
    cancelled: Boolean(event?.cancelled),
    newPhotos: [],
    removedPhotoIds: [],
  }));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (fields) => setForm((current) => ({ ...current, ...fields }));
  const set = (key) => (e) => change({ [key]: e.target.value });

  // A new meetup starts at the usual fee until someone types another.
  const entryFee = form.entryFee ?? String(settings.defaultFee);
  const photos = (event?.gallery ?? []).filter((photo) => !form.removedPhotoIds.includes(photo.id));
  const weekday = isDate(form.date) ? dateParts(form.date).weekday : "";

  async function save(e) {
    e.preventDefault();
    if (!isDate(form.date)) return setError("Pick a date first.");

    const fields = {
      date: form.date,
      title: form.title.trim() || DEFAULT_TITLE,
      entryFee: Math.max(0, Math.round(Number(entryFee) || 0)),
      image: form.image,
      description: form.description
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
      photos: form.newPhotos,
      removedPhotoIds: form.removedPhotoIds,
      cancelled: form.cancelled,
    };

    // Only send the headcount if it was changed here. People may have reserved
    // while this page was open.
    const count = Math.max(0, Math.round(Number(form.attendeeCount) || 0));
    if (!before || count !== before.attendeeCount) fields.attendeeCount = count;

    setError("");
    setSaving(true);
    const result = before ? await updateEvent(before.id, fields) : await addEvent(fields);
    setSaving(false);

    if (!result.ok) return setError(result.error);
    toast(before ? "Changes saved" : "Meetup added");
    navigate("/admin/events");
  }

  return (
    <>
      <BackLink to="/admin/events">Meetups</BackLink>
      <div className="h-5" />
      <AdminHeader
        title={before ? shortDate(before.id) : "Add a meetup"}
        action={
          before && (
            <Link to={`/events/${before.id}`} className="btn btn-white">
              Public page
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          )
        }
      />

      <form onSubmit={save} noValidate className="grid items-start gap-6 xl:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-6">
          <Panel title="The basics">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Date"
                hint={
                  weekday
                    ? `${weekday}, 11:00 AM to 1:00 PM${weekday === "Saturday" ? "" : ". Meetups are usually on a Saturday."}`
                    : "11:00 AM to 1:00 PM"
                }
              >
                <input type="date" className="clay-field" value={form.date} onChange={set("date")} />
              </Field>
              <Field label="Entry fee in ₹" hint="0 shows as Free">
                <input type="number" min="0" className="clay-field" value={entryFee} onChange={set("entryFee")} />
              </Field>
              <Field label="Title" className="sm:col-span-2">
                <input
                  className="clay-field"
                  placeholder={DEFAULT_TITLE}
                  value={form.title}
                  onChange={set("title")}
                />
              </Field>
              <Field
                label={before?.isPast ? "How many came" : "How many are going"}
                hint="Goes up by one with every reservation. Change it to count people who booked elsewhere."
                className="sm:col-span-2"
              >
                <input
                  type="number"
                  min="0"
                  className="clay-field sm:max-w-[200px]"
                  value={form.attendeeCount}
                  onChange={set("attendeeCount")}
                />
              </Field>
              <Field label="What happens" hint="Leave an empty line between paragraphs" className="sm:col-span-2">
                <textarea
                  rows={8}
                  className="clay-field resize-y leading-relaxed"
                  value={form.description}
                  onChange={set("description")}
                />
              </Field>
            </div>
          </Panel>

          <Panel
            title="Cover photo"
            note="The big photo on the meetup's page and card. Without one, a photo from the gallery is used."
          >
            {form.image ? (
              <div className="relative h-[260px]">
                <CoverImage src={form.image} label="This photo didn't load" className="h-full w-full rounded-[16px]" />
                <button
                  type="button"
                  onClick={() => change({ image: "" })}
                  className="btn btn-sm btn-white absolute right-3 top-3"
                >
                  <CloseIcon className="h-4 w-4" />
                  Remove
                </button>
              </div>
            ) : (
              <ImagePicker
                preset="header"
                label="Drop the cover photo here"
                hint="A wide photo works best"
                onError={setError}
                onAdd={([image]) => change({ image })}
              />
            )}
          </Panel>

          <Panel
            title="Gallery"
            note={
              before?.isPast
                ? "The album from the day. It's live in the gallery."
                : "The album from the day. It goes live once the meetup is over."
            }
          >
            {photos.length + form.newPhotos.length > 0 && (
              <ul className="mb-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {photos.map((photo) => (
                  <PhotoTile
                    key={photo.id}
                    src={photo.src}
                    onRemove={() => change({ removedPhotoIds: [...form.removedPhotoIds, photo.id] })}
                  />
                ))}
                {form.newPhotos.map((src) => (
                  <PhotoTile
                    key={src.slice(-60)}
                    src={src}
                    isNew
                    onRemove={() => change({ newPhotos: form.newPhotos.filter((other) => other !== src) })}
                  />
                ))}
              </ul>
            )}
            <ImagePicker
              multiple
              label="Drop photos here"
              hint="As many as you like. They're shrunk for the web before they upload."
              onError={setError}
              onAdd={(images) =>
                setForm((current) => ({ ...current, newPhotos: [...current.newPhotos, ...images] }))
              }
            />
          </Panel>
        </div>

        <div className="flex flex-col gap-6 xl:sticky xl:top-10">
          <Panel>
            {before && (
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-[17px] font-black">Cancelled</p>
                  <p className="text-[14px] leading-relaxed text-muted">
                    It stays listed, so people who reserved can see it's off.
                  </p>
                </div>
                <Switch
                  label="Cancelled"
                  checked={form.cancelled}
                  onChange={(cancelled) => change({ cancelled })}
                />
              </div>
            )}
            <ErrorNote className="mb-4">{error}</ErrorNote>
            <BusyButton type="submit" busy={saving} className="btn-lg btn-primary w-full">
              {before ? "Save changes" : "Add the meetup"}
            </BusyButton>
          </Panel>

          {before && <DoorList event={before} />}
        </div>
      </form>
    </>
  );
}

function PhotoTile({ src, isNew, onRemove }) {
  return (
    <li className="relative">
      <CoverImage src={src} className="aspect-square w-full rounded-[14px]" />
      {isNew && (
        <span className="absolute bottom-2 left-2 rounded-full bg-accent px-2.5 py-0.5 text-[12px] font-bold text-white">
          New
        </span>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove this photo"
        className="btn btn-white absolute right-1.5 top-1.5 h-9 w-9 p-0"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </li>
  );
}

/** Everyone who reserved on the site, for whoever is standing at the door. */
function DoorList({ event }) {
  const { data: people, error, loading } = useLoad(() => eventsApi.getDoorList(event.serverId));

  function download() {
    downloadCsv(
      `door-list-${event.id}.csv`,
      [
        ["Name", (person) => person.name],
        ["Email", (person) => person.email],
        ["Payment", (person) => person.payment_status || (event.entryFee ? "pay at the door" : "free")],
        ["Reference", (person) => person.payment_ref],
      ],
      people,
    );
  }

  return (
    <Panel
      title="Door list"
      action={
        people?.length > 0 && (
          <button type="button" onClick={download} className="btn btn-sm btn-white">
            Download
          </button>
        )
      }
    >
      {loading ? (
        <p className="text-[15px] text-muted">Getting the list</p>
      ) : error ? (
        <ErrorNote>{error}</ErrorNote>
      ) : people.length === 0 ? (
        <p className="text-[15px] leading-relaxed text-muted">Nobody has reserved on the site.</p>
      ) : (
        <ul className="-mr-2 flex max-h-[460px] flex-col gap-4 overflow-y-auto pr-2">
          {people.map((person) => (
            <li key={person.id} className="flex items-start gap-3">
              <Avatar person={person} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[15.5px] font-extrabold">{person.name}</p>
                <p className="mb-1.5 truncate text-[13.5px] text-muted">{person.email}</p>
                <PaymentPill status={person.payment_status} fee={event.entryFee} past={event.isPast} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
