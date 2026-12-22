import CountUp from "./CountUp.jsx";
import { CalendarArt, ChatArt, HeartArt } from "./ClayArt.jsx";

const LOOK = {
  editions: { tone: "clay-sky", Art: CalendarArt },
  members: { tone: "clay-rose", Art: HeartArt },
  connections: { tone: "clay-butter", Art: ChatArt },
};

export default function Stats({ items }) {
  return (
    <div className="mt-14 grid gap-5 sm:grid-cols-3 md:mt-20">
      {items.map(({ id, value, suffix, label }) => {
        const { tone, Art } = LOOK[id] || LOOK.editions;
        return (
          <div key={id} data-stagger className="reveal">
            <div className={`clay flex items-center justify-between gap-3 rounded-card px-6 py-6 sm:flex-col-reverse sm:items-start sm:py-7 lg:flex-row lg:items-center ${tone}`}>
              <div>
                <div className="font-display text-[38px] font-black tabular-nums leading-none tracking-[-0.03em] lg:text-[44px]">
                  <CountUp to={value} duration={1.2} separator="," />
                  {suffix}
                </div>
                <div className="mt-2 text-[15.5px] font-semibold text-muted">{label}</div>
              </div>
              <Art className="w-[60px] shrink-0 lg:w-[68px]" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
