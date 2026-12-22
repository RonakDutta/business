import { useNow } from "../hooks/useNow.js";

/** Days, hours, minutes and seconds in four pressed-in wells. */
export default function Countdown({ to }) {
  const now = useNow();
  const left = Math.max(0, Math.floor((new Date(to).getTime() - now) / 1000));

  if (left === 0) {
    return (
      <p className="clay-inset rounded-[14px] bg-[#e3ebff] px-5 py-4 font-display text-[18px] font-black text-accent">
        It's on right now. Come in.
      </p>
    );
  }

  const boxes = [
    [Math.floor(left / 86400), "days"],
    [Math.floor(left / 3600) % 24, "hours"],
    [Math.floor(left / 60) % 60, "min"],
    [left % 60, "sec"],
  ];

  return (
    <div role="timer" aria-label={`Starts in ${boxes[0][0]} days`} className="grid grid-cols-4 gap-2.5 sm:gap-3">
      {boxes.map(([value, label]) => (
        <div
          key={label}
          aria-hidden="true"
          className="clay-inset flex flex-col items-center rounded-[14px] bg-[#e3ebff] py-3.5"
        >
          <span className="font-display text-[28px] font-black tabular-nums leading-none text-accent sm:text-[34px]">
            {String(value).padStart(2, "0")}
          </span>
          <span className="mt-1.5 text-[12.5px] font-semibold text-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}
