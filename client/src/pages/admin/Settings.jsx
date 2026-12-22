import { useEffect, useState } from "react";
import { settingsApi, venueApi } from "../../api";
import { AdminHeader, Loaded, Panel } from "../../components/admin.jsx";
import { BusyButton, ErrorNote, Field, Switch } from "../../components/ui.jsx";
import { useEvents } from "../../context/EventsContext.jsx";
import { useSite } from "../../context/SiteContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useLoad } from "../../hooks/useLoad.js";
import { usePageTitle } from "../../hooks/usePageTitle.js";

/* One form, saving one group of settings. */
function useForm(initial, save) {
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return {
    form,
    error,
    busy,
    change: (fields) => setForm((current) => ({ ...current, ...fields })),
    set: (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value })),
    async submit(e) {
      e.preventDefault();
      setBusy(true);
      setError("");
      try {
        await save(form);
        toast("Saved");
      } catch (err) {
        setError(err.message);
      }
      setBusy(false);
    },
  };
}

const SaveRow = ({ busy, error }) => (
  <div className="mt-6 flex flex-col items-start gap-4">
    <ErrorNote>{error}</ErrorNote>
    <BusyButton type="submit" busy={busy} className="btn-primary">
      Save
    </BusyButton>
  </div>
);

function Calendar({ settings, onSave }) {
  const { reloadEvents } = useEvents();
  const { form, change, set, submit, busy, error } = useForm(
    {
      autoSchedule: settings.autoSchedule,
      editionsAhead: String(settings.editionsAhead),
      defaultFee: String(settings.defaultFee),
    },
    async (fields) => {
      await onSave({
        autoSchedule: fields.autoSchedule,
        editionsAhead: Number(fields.editionsAhead),
        defaultFee: Number(fields.defaultFee),
      });
      await reloadEvents();
    },
  );

  return (
    <form onSubmit={submit} noValidate>
      <Panel title="Calendar">
        <div className="clay-inset flex items-center justify-between gap-5 rounded-[16px] bg-[#f1f5fd] p-5">
          <div>
            <p className="font-display text-[17px] font-black">Add meetups automatically</p>
            <p className="mt-0.5 max-w-[52ch] text-[14.5px] leading-relaxed text-muted">
              Every second Saturday goes on the calendar by itself, so the site
              is never empty. Dates you delete stay deleted.
            </p>
          </div>
          <Switch
            label="Add meetups automatically"
            checked={form.autoSchedule}
            onChange={(autoSchedule) => change({ autoSchedule })}
          />
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="How many to keep ahead" hint="Between 1 and 12">
            <input
              type="number"
              min="1"
              max="12"
              className="clay-field"
              disabled={!form.autoSchedule}
              value={form.editionsAhead}
              onChange={set("editionsAhead")}
            />
          </Field>
          <Field label="Usual entry fee in ₹" hint="For new meetups. Existing ones keep theirs.">
            <input type="number" min="0" className="clay-field" value={form.defaultFee} onChange={set("defaultFee")} />
          </Field>
        </div>
        <SaveRow busy={busy} error={error} />
      </Panel>
    </form>
  );
}

function Payments({ settings, onSave }) {
  const { form, set, submit, busy, error } = useForm(
    { upiId: settings.upiId || "", upiName: settings.upiName || "" },
    onSave,
  );

  return (
    <form onSubmit={submit} noValidate>
      <Panel
        title="Taking payments"
        note="Add your UPI ID and people pay when they reserve, with a QR code and a screenshot for you to check. Leave it empty and they pay at the door."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="UPI ID" hint="Check it twice. This is where the money goes.">
            <input className="clay-field" placeholder="name@bank" value={form.upiId} onChange={set("upiId")} />
          </Field>
          <Field label="Name on the UPI account" hint="Shown to people when they pay">
            <input className="clay-field" placeholder="Business 4.0" value={form.upiName} onChange={set("upiName")} />
          </Field>
        </div>
        <SaveRow busy={busy} error={error} />
      </Panel>
    </form>
  );
}

function Film({ settings, onSave }) {
  const { form, set, submit, busy, error } = useForm({ filmUrl: settings.filmUrl || "" }, onSave);

  return (
    <form onSubmit={submit} noValidate>
      <Panel
        title="The film"
        note="A YouTube or Vimeo link, or a link to a video file. It goes across the top of the home page. Leave it empty to hide it."
      >
        <Field label="Link">
          <input
            type="url"
            className="clay-field"
            placeholder="https://youtu.be/"
            value={form.filmUrl}
            onChange={set("filmUrl")}
          />
        </Field>
        <SaveRow busy={busy} error={error} />
      </Panel>
    </form>
  );
}

function Venue({ venue }) {
  const { reloadVenue } = useSite();
  const { form, set, submit, busy, error } = useForm(
    {
      name: venue.name || "",
      shortName: venue.shortName || "",
      address: venue.address || "",
      city: venue.city || "",
      gate: venue.gate || "",
      helpline: venue.helpline || "",
      helplineNote: venue.helplineNote || "",
      station: venue.metro?.station || "",
      exit: venue.metro?.exit || "",
      walk: venue.metro?.walk || "",
      walkTo: venue.metro?.walkTo || "",
    },
    async ({ station, exit, walk, walkTo, ...fields }) => {
      if (!fields.name.trim()) throw new Error("The venue needs a name.");
      await venueApi.updateVenue(venue.id, { ...fields, metro: { station, exit, walk, walkTo } });
      await reloadVenue();
    },
  );

  const input = (key, label, hint, className) => (
    <Field label={label} hint={hint} className={className}>
      <input className="clay-field" value={form[key]} onChange={set(key)} />
    </Field>
  );

  return (
    <form onSubmit={submit} noValidate>
      <Panel title="The venue" note="Every meetup is here, so changing it changes every page.">
        <div className="grid gap-5 sm:grid-cols-2">
          {input("name", "Full name")}
          {input("shortName", "Short name", "Used on cards")}
          {input("address", "Address", "", "sm:col-span-2")}
          {input("city", "City and PIN code")}
          {input("gate", "Which gate to use")}
          {input("helpline", "Helpline number")}
          {input("helplineNote", "Note under the helpline")}
          {input("station", "Nearest metro station")}
          {input("exit", "Metro exit")}
          {input("walk", "Walk from the exit", "Like 5 min walk")}
          {input("walkTo", "Walk to")}
        </div>
        <SaveRow busy={busy} error={error} />
      </Panel>
    </form>
  );
}

export default function Settings() {
  const { reloadSettings } = useSite();
  const settings = useLoad(settingsApi.getSettings);
  const venue = useLoad(venueApi.getVenue);
  usePageTitle("Settings");

  // Whatever an earlier visit loaded may be old, so refresh the site's copy.
  useEffect(() => {
    reloadSettings().catch(() => {});
  }, [reloadSettings]);

  async function save(fields) {
    await settingsApi.updateSettings(fields);
    await reloadSettings();
  }

  return (
    <>
      <AdminHeader title="Settings" />
      <Loaded state={settings}>
        {(data) => (
          <div className="flex flex-col gap-6">
            <Calendar settings={data} onSave={save} />
            <Payments settings={data} onSave={save} />
            <Film settings={data} onSave={save} />
            <Loaded state={venue}>{(place) => (place ? <Venue venue={place} /> : null)}</Loaded>
          </div>
        )}
      </Loaded>
    </>
  );
}
