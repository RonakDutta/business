import { dateParts } from "../lib/format.js";

/** The tear-off calendar page with the day and month on it. */
export default function DateChip({ date, cancelled = false, className = "" }) {
  const { day, month } = dateParts(date);

  return (
    <span
      className={`clay-sm clay-white flex w-[62px] shrink-0 flex-col overflow-hidden rounded-[14px] text-center font-display font-black ${className}`}
    >
      <span
        className={`py-1 text-[12.5px] leading-tight text-white ${cancelled ? "bg-[#c22a52]" : "bg-accent"}`}
      >
        {month}
      </span>
      <span className="pb-2 pt-1.5 text-[25px] leading-none tracking-[-0.03em]">{day}</span>
    </span>
  );
}
