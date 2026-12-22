import { useEffect, useRef } from "react";
import BackLink from "./BackLink.jsx";
import Spinner from "./Spinner.jsx";
import { CloseIcon } from "./icons.jsx";

/* The small shared pieces every page is put together from. */

export function Heading({ as: Tag = "h2", className = "", children }) {
  return (
    <Tag
      className={`text-balance text-[32px] font-black leading-[1.1] tracking-[-0.025em] sm:text-[42px] md:text-[48px] ${className}`}
    >
      {children}
    </Tag>
  );
}

/** The top of an inner page: back link, title, a line of text, an object. */
export function PageHeader({ title, back, art: ArtPiece, children }) {
  return (
    <header>
      {back && <BackLink to={back.to}>{back.label}</BackLink>}
      <div className="mt-6 flex items-center justify-between gap-8">
        <div className="reveal max-w-[640px]">
          <Heading as="h1">{title}</Heading>
          {children && (
            <p className="mt-4 text-[16.5px] leading-[1.7] text-muted sm:text-[18px]">{children}</p>
          )}
        </div>
        {ArtPiece && (
          <ArtPiece className="hidden w-[100px] shrink-0 sm:block lg:w-[124px]" />
        )}
      </div>
    </header>
  );
}

/** What a list shows when there is nothing in it. */
export function EmptyState({ art: ArtPiece, title, action, className = "", children }) {
  return (
    <div
      className={`clay clay-white flex flex-col items-center rounded-panel px-6 py-12 text-center sm:py-14 ${className}`}
    >
      {ArtPiece && <ArtPiece className="mb-4 w-[110px]" />}
      <h2 className="text-[22px] font-black tracking-[-0.02em]">{title}</h2>
      {children && (
        <p className="mt-2 max-w-[420px] text-[15.5px] leading-[1.65] text-muted">{children}</p>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

const PILL_TONES = {
  blue: "bg-[#dbe6ff] text-[#1a46c4]",
  green: "bg-[#c9f2dd] text-[#0c5f3b]",
  amber: "bg-[#ffecb5] text-[#6f4c00]",
  red: "bg-[#ffd5df] text-[#a01a40]",
  grey: "bg-[#e6ebf9] text-[#4b5676]",
};

export function Pill({ tone = "blue", className = "", children }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-bold ${PILL_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** A label above a field, with an optional hint or error below it. */
export function Field({ label, hint, error, className = "", children }) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="font-display text-[14.5px] font-extrabold text-ink">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="text-[13px] font-semibold text-[#b3234b]">
          {error}
        </span>
      ) : (
        hint && <span className="text-[13px] leading-relaxed text-subtle">{hint}</span>
      )}
    </label>
  );
}

export function ErrorNote({ children, className = "" }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className={`rounded-[12px] bg-[#ffe0e8] px-4 py-3 text-[14px] font-semibold leading-relaxed text-[#a01a40] ${className}`}
    >
      {children}
    </p>
  );
}

/** A button that shows it is working and can't be pressed twice. */
export function BusyButton({ busy, className = "", children, ...props }) {
  return (
    <button {...props} disabled={busy || props.disabled} className={`btn ${className}`}>
      {busy && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

/** On/off. */
export function Switch({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`clay-inset relative h-9 w-16 shrink-0 rounded-full transition-colors duration-300 disabled:opacity-60 ${
        checked ? "bg-accent" : "bg-[#d5def6]"
      }`}
    >
      <span
        className={`clay-sm clay-white absolute left-1 top-1 h-7 w-7 rounded-full transition-[translate] duration-300 ease-squish ${
          checked ? "translate-x-7" : ""
        }`}
      />
    </button>
  );
}

/** A clay dialog. Escape and a click outside close it. */
export function Dialog({ title, onClose, children, wide = false }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const before = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    panel.current?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") close.current();
      if (event.key !== "Tab") return;

      // Keep Tab inside the dialog.
      const items = panel.current.querySelectorAll(
        "a[href], button:not(:disabled), input:not(:disabled), textarea, select",
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && [first, panel.current].includes(document.activeElement)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[70] overflow-y-auto bg-[#1b2447]/45 backdrop-blur-[3px]"
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="flex min-h-full items-end justify-center p-3 sm:items-center sm:p-6"
        onPointerDown={(event) => event.target === event.currentTarget && onClose()}
      >
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          className={`menu-pop clay clay-white relative w-full rounded-[22px] p-6 outline-none sm:p-8 ${
            wide ? "max-w-[620px]" : "max-w-[480px]"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-[24px] font-black leading-tight tracking-[-0.02em]">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="btn btn-white -mr-1 -mt-1 h-11 w-11 shrink-0 p-0"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

/** "Are you sure?" */
export function ConfirmDialog({ title, children, confirmLabel, danger, busy, onConfirm, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <div className="mt-3 text-[15.5px] leading-[1.65] text-muted">{children}</div>
      <div className="mt-7 flex flex-wrap justify-end gap-3">
        <button type="button" onClick={onClose} className="btn btn-white">
          Go back
        </button>
        <BusyButton
          type="button"
          busy={busy}
          onClick={onConfirm}
          className={danger ? "btn-danger" : "btn-primary"}
        >
          {confirmLabel}
        </BusyButton>
      </div>
    </Dialog>
  );
}
