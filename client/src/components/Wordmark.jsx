/** The logo and name. `light` is for the blue slab in the footer. */
export default function Wordmark({ light = false, small = false }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={`clay-sm clay-white grid shrink-0 place-items-center rounded-full p-[3px] ${
          small ? "h-9 w-9" : "h-11 w-11"
        }`}
      >
        <img
          src="/images/logo/logo.jpeg"
          alt=""
          className="h-full w-full rounded-full object-cover"
        />
      </span>

      <span
        className={`flex items-center gap-1.5 font-display font-black leading-none tracking-[-0.03em] ${
          small ? "text-[17px]" : "text-[20px]"
        } ${light ? "text-white" : "text-ink"}`}
      >
        Business
        {/* 4.0 sits on its own little tag. */}
        <span
          className={`rounded-[8px] px-[0.45em] py-[0.32em] text-[0.8em] ${
            light ? "clay-sm bg-white text-accent" : "btn-primary"
          }`}
        >
          4.0
        </span>
      </span>
    </span>
  );
}
