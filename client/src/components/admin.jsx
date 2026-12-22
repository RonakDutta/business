import { ServerLoader } from "./ServerLoader.jsx";
import { EmptyState } from "./ui.jsx";
import { SearchIcon } from "./icons.jsx";

/* Pieces shared by the organiser pages. */

export function AdminHeader({ title, action, children }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-[620px]">
        <h1 className="text-[34px] font-black leading-tight tracking-[-0.03em] sm:text-[42px]">{title}</h1>
        {children && <p className="mt-2 text-[16px] leading-[1.65] text-muted">{children}</p>}
      </div>
      {action}
    </header>
  );
}

export function Panel({ title, note, action, className = "", children }) {
  return (
    <section className={`clay clay-white rounded-[22px] p-5 sm:p-7 ${className}`}>
      {title && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[21px] font-black tracking-[-0.02em]">{title}</h2>
            {note && <p className="mt-1 max-w-[60ch] text-[14.5px] leading-relaxed text-muted">{note}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** The switch above a list. `options` is [{ id, label, count }]. */
export function Tabs({ value, onChange, options }) {
  return (
    <div className="clay-track max-w-full overflow-x-auto">
      {options.map(({ id, label, count }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 font-display text-[14.5px] font-extrabold transition-colors duration-200 sm:px-5 ${
            value === id ? "clay-sm clay-white text-accent" : "text-muted hover:text-ink"
          }`}
        >
          {label}
          {count > 0 && <span className="text-[13px] tabular-nums opacity-80">{count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange, label }) {
  return (
    <label className="relative block w-full sm:w-[270px]">
      <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-subtle" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="clay-field rounded-full py-3 pl-12"
      />
    </label>
  );
}

/** Loading, then an error with a way to retry, then the content. */
export function Loaded({ state, children }) {
  if (state.loading) return <ServerLoader />;
  if (state.error) {
    return (
      <EmptyState
        title="This didn't load"
        action={
          <button type="button" onClick={state.reload} className="btn btn-primary">
            Try again
          </button>
        }
      >
        {state.error}
      </EmptyState>
    );
  }
  return children(state.data);
}
