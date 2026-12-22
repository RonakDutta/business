import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AttendDialog from "./AttendDialog.jsx";
import DateChip from "./DateChip.jsx";
import { ConfirmDialog, ErrorNote } from "./ui.jsx";
import { CheckIcon, HeartIcon, ShareIcon } from "./icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useRsvp } from "../context/RsvpContext.jsx";
import { useSavedEvents } from "../context/SavedEventsContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { useShare } from "../hooks/useShare.js";
import { priceLabel } from "../lib/format.js";

/**
 * The bar pinned to the bottom of an event page: the date, save, share, and the
 * one button that matters. The page leaves room for it with bottom padding.
 */
export default function EventActionBar({ event }) {
  const { isSaved, toggle } = useSavedEvents();
  const { share, shared } = useShare(event);
  const { user } = useAuth();
  const { isGoing, paymentStatus, cancel } = useRsvp();
  const toast = useToast();
  const navigate = useNavigate();

  const [dialog, setDialog] = useState(null); // null | "attend" | "leave"
  const [leaving, setLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState("");

  const { cancelled, isPast } = event;
  const saved = isSaved(event.id);
  const going = isGoing(event.id);
  const rejected = going && paymentStatus(event.id) === "rejected";
  const hasPhotos = event.gallery.length > 0;

  async function leave() {
    setLeaving(true);
    const result = await cancel(event.id);
    setLeaving(false);

    if (!result.ok) return setLeaveError(result.error);
    setDialog(null);
    toast("Your seat is free for someone else");
  }

  // The main button: what it says and what it does.
  let action = null;
  if (cancelled) {
    action = null;
  } else if (isPast) {
    if (hasPhotos) action = { label: "See the photos", run: () => navigate(`/gallery/${event.id}`) };
  } else if (!user) {
    action = {
      label: "Sign in to reserve",
      run: () => navigate(`/login?next=${encodeURIComponent(`/events/${event.id}`)}`),
    };
  } else if (rejected) {
    action = { label: "Send payment again", run: () => setDialog("attend") };
  } else if (going) {
    action = { label: "You're going", going: true, run: () => setDialog("leave") };
  } else {
    action = { label: `Reserve, ${priceLabel(event.entryFee)}`, run: () => setDialog("attend") };
  }

  const line = isPast
    ? `${event.attendeeCount} came`
    : event.attendeeCount > 0
      ? `${event.attendeeCount} going`
      : "Be the first to reserve";

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-5">
        <div className="clay clay-white pointer-events-auto mx-auto flex max-w-[860px] items-center gap-2.5 rounded-[20px] p-2.5 sm:gap-4 sm:rounded-[22px] sm:p-3">
          <DateChip date={event.id} cancelled={cancelled} className="max-sm:w-[54px]" />

          <div className="hidden min-w-0 flex-1 sm:block">
            <div className="truncate font-display text-[17px] font-black">{event.title}</div>
            <div className="text-[14px] text-muted">{cancelled ? "This one is off" : line}</div>
          </div>

          <button
            type="button"
            onClick={() => toggle(event.id)}
            aria-pressed={saved}
            aria-label={saved ? "Remove from saved" : "Save this event"}
            className={`btn btn-white h-12 w-12 shrink-0 p-0 ${saved ? "text-[#e03a63]" : "text-subtle"}`}
          >
            <HeartIcon filled={saved} className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={share}
            aria-label="Share this event"
            className="btn btn-white hidden h-12 w-12 shrink-0 p-0 text-subtle min-[400px]:inline-flex"
          >
            {shared ? <CheckIcon className="h-5 w-5 text-accent" /> : <ShareIcon className="h-5 w-5" />}
          </button>
          <span role="status" className="sr-only">{shared ? "Link copied" : ""}</span>

          {action ? (
            <button
              type="button"
              onClick={action.run}
              className={`btn min-h-[52px] flex-1 px-4 sm:flex-none sm:px-7 ${
                action.going ? "clay-sm clay-mint text-[#0c5f3b]" : "btn-primary"
              }`}
            >
              {action.going && <CheckIcon className="h-5 w-5" />}
              {action.label}
            </button>
          ) : (
            <span className="flex-1 px-3 text-center font-display text-[16px] font-extrabold text-muted sm:flex-none sm:px-6">
              {cancelled ? "Cancelled" : "This one is over"}
            </span>
          )}
        </div>
      </div>

      {dialog === "attend" && <AttendDialog event={event} onClose={() => setDialog(null)} />}

      {dialog === "leave" && (
        <ConfirmDialog
          title="Can't make it?"
          confirmLabel="Give up my seat"
          danger
          busy={leaving}
          onConfirm={leave}
          onClose={() => setDialog(null)}
        >
          We'll take your name off the list so the chair goes to someone else.
          You can reserve again any time before the meetup
          {paymentStatus(event.id) ? ", and you won't have to pay twice" : ""}.
          <ErrorNote className="mt-4">{leaveError}</ErrorNote>
        </ConfirmDialog>
      )}
    </>
  );
}
