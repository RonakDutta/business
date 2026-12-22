import { useState } from "react";
import { teamApi } from "../../api";
import { AdminHeader, Loaded } from "../../components/admin.jsx";
import Avatar from "../../components/Avatar.jsx";
import { PeopleArt } from "../../components/ClayArt.jsx";
import ImagePicker from "../../components/ImagePicker.jsx";
import { BusyButton, ConfirmDialog, Dialog, EmptyState, ErrorNote, Field } from "../../components/ui.jsx";
import { PencilIcon, PlusIcon, TrashIcon } from "../../components/icons.jsx";
import { team as startingTeam } from "../../data/team.js";
import { useSite } from "../../context/SiteContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { useLoad } from "../../hooks/useLoad.js";
import { usePageTitle } from "../../hooks/usePageTitle.js";
import { dataUrlToBlob, isUploadedImage } from "../../lib/image.js";

function MemberDialog({ person, position, onSaved, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: person?.name ?? "",
    role: person?.role ?? "Organiser",
    linkedin: person?.linkedin ?? "",
    position: String(person?.position ?? position),
    image: person?.image ?? "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  async function save(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Add their name.");
    const linkedin = form.linkedin.trim();
    if (linkedin && !/^https?:\/\//.test(linkedin)) {
      return setError("The LinkedIn link has to start with https://");
    }

    const fields = {
      name: form.name.trim(),
      role: form.role.trim(),
      linkedin,
      position: Number(form.position) || 0,
      image: isUploadedImage(form.image) ? dataUrlToBlob(form.image) : undefined,
    };

    setBusy(true);
    setError("");
    try {
      if (person) await teamApi.updateMember(person.id, fields);
      else await teamApi.addMember(fields);
      await onSaved();
      toast(person ? "Changes saved" : `${fields.name} added`);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Dialog title={person ? `Edit ${person.name}` : "Add someone"} onClose={onClose}>
      <form onSubmit={save} noValidate className="mt-5 flex flex-col gap-5">
        {form.image ? (
          <div className="flex items-center gap-4">
            <Avatar key={form.image} person={{ name: form.name, image: form.image }} size={84} />
            <button
              type="button"
              onClick={() => setForm((current) => ({ ...current, image: "" }))}
              className="btn btn-sm btn-white"
            >
              Choose another photo
            </button>
          </div>
        ) : (
          <ImagePicker
            label="Their photo"
            hint="Upright photos fit best"
            onError={setError}
            onAdd={([image]) => setForm((current) => ({ ...current, image }))}
          />
        )}
        <Field label="Name">
          <input className="clay-field" value={form.name} onChange={set("name")} />
        </Field>
        <div className="grid grid-cols-[1fr_110px] gap-4">
          <Field label="Role">
            <input className="clay-field" value={form.role} onChange={set("role")} />
          </Field>
          <Field label="Order">
            <input type="number" className="clay-field" value={form.position} onChange={set("position")} />
          </Field>
        </div>
        <Field label="LinkedIn link" hint="Leave empty if they don't have one">
          <input
            type="url"
            className="clay-field"
            placeholder="https://linkedin.com/in/"
            value={form.linkedin}
            onChange={set("linkedin")}
          />
        </Field>
        <ErrorNote>{error}</ErrorNote>
        <BusyButton type="submit" busy={busy} className="btn-lg btn-primary">
          {person ? "Save changes" : "Add to the team"}
        </BusyButton>
      </form>
    </Dialog>
  );
}

export default function TeamAdmin() {
  const { reloadTeam } = useSite();
  const state = useLoad(teamApi.getTeam);
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | "new" | a person
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  usePageTitle("Team");

  // This page and the rest of the site each keep a copy.
  const refresh = () => Promise.all([state.reload(), reloadTeam()]);

  async function addStartingTeam() {
    setBusy(true);
    try {
      for (const [index, person] of startingTeam.entries()) {
        await teamApi.addMember({ name: person.name, role: person.role, position: index + 1 });
      }
      toast("Team added");
    } catch (err) {
      toast(err.message, "error");
    }
    await refresh();
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    try {
      await teamApi.deleteMember(removing.id);
      await refresh();
      toast(`${removing.name} removed`);
    } catch (err) {
      toast(err.message, "error");
    }
    setBusy(false);
    setRemoving(null);
  }

  return (
    <>
      <AdminHeader
        title="Team"
        action={
          <button type="button" onClick={() => setEditing("new")} className="btn btn-primary">
            <PlusIcon className="h-4 w-4" />
            Add someone
          </button>
        }
      >
        The organisers shown on the home page and the team page.
      </AdminHeader>

      <Loaded state={state}>
        {(team) => team.length === 0 ? (
        <EmptyState
          art={PeopleArt}
          title="Nobody added yet"
          action={
            <BusyButton type="button" busy={busy} onClick={addStartingTeam} className="btn-primary">
              Start with these {startingTeam.length} names
            </BusyButton>
          }
        >
          The site is showing {startingTeam.map((person) => person.name).join(", ")} without
          photos. Bring them in here to add photos and links.
        </EmptyState>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {team.map((person) => (
            <li key={person.id} className="clay clay-white flex items-center gap-4 rounded-card p-4">
              <Avatar person={person} size={72} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[19px] font-black">{person.name}</p>
                <p className="text-[14.5px] text-muted">{person.role}</p>
                {!person.image && <p className="text-[14px] font-semibold text-[#8a5a00]">No photo yet</p>}
              </div>
              <button
                type="button"
                onClick={() => setEditing(person)}
                aria-label={`Edit ${person.name}`}
                className="btn btn-white h-11 w-11 p-0 text-accent"
              >
                <PencilIcon className="h-[18px] w-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => setRemoving(person)}
                aria-label={`Remove ${person.name}`}
                className="btn btn-white h-11 w-11 p-0 text-[#b3234b]"
              >
                <TrashIcon className="h-[18px] w-[18px]" />
              </button>
            </li>
          ))}
        </ul>
      )}
      </Loaded>

      {editing && (
        <MemberDialog
          person={editing === "new" ? null : editing}
          position={(state.data?.length ?? 0) + 1}
          onSaved={refresh}
          onClose={() => setEditing(null)}
        />
      )}
      {removing && (
        <ConfirmDialog
          title={`Remove ${removing.name}?`}
          confirmLabel="Remove"
          danger
          busy={busy}
          onConfirm={remove}
          onClose={() => setRemoving(null)}
        >
          They'll disappear from the home page and the team page. This doesn't
          touch their account.
        </ConfirmDialog>
      )}
    </>
  );
}
