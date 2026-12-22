import AvatarStack from "./AvatarStack.jsx";
import Wordmark from "./Wordmark.jsx";

/**
 * A meetup name badge, the kind you stick on at the door. It fills in as you
 * type on the sign-up page, and it's handed to you when an RSVP goes through.
 *
 * `stub` is the text in the bottom corner, e.g. the date. Without one it shows
 * who is going to `event`. `compact` is the slim strip used on phones.
 */
export default function NameBadge({ name, placeholder, greeting, event, stub, compact = false }) {
  const nameColor = name ? "text-ink" : "text-faint";

  if (compact) {
    return (
      <div className="clay clay-white flex items-center gap-4 rounded-[18px] p-2">
        <div className="btn-primary rounded-[14px] px-5 py-3">
          <div className="font-display text-[19px] font-black leading-none">Hello</div>
          <div className="mt-1 text-[12.5px] font-semibold">{greeting}</div>
        </div>
        <div className={`min-w-0 flex-1 truncate pr-4 font-display text-[23px] font-black tracking-[-0.02em] ${nameColor}`}>
          {name || placeholder}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[420px]">
      {/* The clip and the slot it goes through */}
      <div aria-hidden="true" className="clay-sm clay-sky relative z-10 mx-auto -mb-5 h-12 w-16 rounded-[12px]" />

      <div className="clay clay-white rounded-[24px] p-3.5">
        <div className="clay-blue rounded-[20px] px-7 pb-6 pt-8 text-center">
          <span aria-hidden="true" className="mx-auto mb-4 block h-3.5 w-20 rounded-full bg-[#1c43b8] shadow-[inset_2px_3px_5px_rgba(0,0,0,.35)]" />
          <div className="font-display text-[40px] font-black leading-none tracking-[-0.03em]">Hello</div>
          <div className="mt-1.5 text-[17px] font-semibold">{greeting}</div>
        </div>

        <div className={`truncate px-4 py-9 text-center font-display text-[40px] font-black leading-tight tracking-[-0.03em] ${nameColor}`}>
          {name || placeholder}
        </div>

        <div className="clay-inset flex min-h-[64px] items-center justify-between gap-3 rounded-[16px] bg-[#f1f5fd] px-4 py-3">
          <Wordmark small />
          {stub ? (
            <span className="text-right font-display text-[14px] font-extrabold leading-snug text-muted">{stub}</span>
          ) : (
            event?.attendeeCount > 0 && (
              <span className="flex items-center gap-2 text-[14px] font-semibold text-muted">
                <AvatarStack people={event.attendees} total={event.attendeeCount} max={3} size={28} />
                going
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}
