import { useState } from "react";
import { Link } from "react-router-dom";
import { dateParts, shortDate } from "../lib/format.js";

/* A round number at or above the tallest bar, so the top line is readable. */
function niceTop(max) {
  const step = max > 100 ? 50 : max > 40 ? 20 : max > 20 ? 10 : 5;
  return Math.max(step, Math.ceil(max / step) * step);
}

/** How many people came to each of the last meetups. */
export default function TurnoutChart({ events }) {
  const [active, setActive] = useState(null);

  const bars = events.slice(0, 12).reverse();
  const top = niceTop(Math.max(...bars.map((event) => event.attendeeCount), 1));
  const lines = [top, top / 2, 0];

  return (
    <div>
      <div className="flex gap-3">
        <div aria-hidden="true" className="relative h-[210px] w-7 shrink-0 text-right text-[13px] tabular-nums text-subtle">
          {lines.map((value) => (
            <span
              key={value}
              className="absolute right-0 translate-y-1/2"
              style={{ bottom: `${(value / top) * 100}%` }}
            >
              {value}
            </span>
          ))}
        </div>

        <div className="relative h-[210px] flex-1">
          {lines.map((value) => (
            <span
              key={value}
              aria-hidden="true"
              className="absolute inset-x-0 h-px bg-line-strong"
              style={{ bottom: `${(value / top) * 100}%` }}
            />
          ))}

          <div className="absolute inset-0 flex">
            {bars.map((event) => (
              <Link
                key={event.id}
                to={`/admin/events/${event.id}`}
                aria-label={`${shortDate(event.id)}: ${event.attendeeCount} came`}
                onMouseEnter={() => setActive(event.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(event.id)}
                onBlur={() => setActive(null)}
                className="relative flex h-full flex-1 items-end justify-center rounded-t-[12px]"
              >
                <span
                  className="w-[58%] max-w-[26px] rounded-t-[6px] bg-accent transition-opacity duration-150"
                  style={{
                    height: `${(event.attendeeCount / top) * 100}%`,
                    opacity: active && active !== event.id ? 0.4 : 1,
                  }}
                />
                {active === event.id && (
                  <span
                    className="clay-sm clay-white pointer-events-none absolute z-10 whitespace-nowrap rounded-[12px] px-3.5 py-2 text-center"
                    style={{ bottom: `min(calc(${(event.attendeeCount / top) * 100}% + 10px), 150px)` }}
                  >
                    <span className="block font-display text-[17px] font-black leading-tight">
                      {event.attendeeCount} came
                    </span>
                    <span className="block text-[13px] text-muted">{shortDate(event.id)}</span>
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="mt-2.5 flex pl-10">
        {bars.map((event) => {
          const { day, month } = dateParts(event.id);
          return (
            <span key={event.id} className="flex-1 text-center text-[13px] leading-tight text-muted">
              {day}
              <br />
              {month}
            </span>
          );
        })}
      </div>
    </div>
  );
}
