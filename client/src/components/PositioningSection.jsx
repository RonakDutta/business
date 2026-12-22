import CoverImage from "./CoverImage.jsx";
import { BulbArt, ChartArt, CompassArt, LifebuoyArt } from "./ClayArt.jsx";
import { Heading } from "./ui.jsx";

const PILLARS = [
  {
    label: "Ideas",
    note: "Say the half-formed one out loud and let the room shape it.",
    Art: BulbArt,
    tone: "clay-butter",
  },
  {
    label: "Insights",
    note: "What actually worked last quarter, numbers and all.",
    Art: ChartArt,
    tone: "clay-mint",
  },
  {
    label: "Exploration",
    note: "Sit in on a trade you know nothing about.",
    Art: CompassArt,
    tone: "clay-lilac",
  },
  {
    label: "Business support",
    note: "A supplier, a first hire, a second opinion before you sign.",
    Art: LifebuoyArt,
    tone: "clay-rose",
  },
];

// What the room is for: four lumps of coloured clay around a photo of it.
export default function PositioningSection() {
  return (
    <section className="px-5 py-14 sm:px-6 md:px-10 md:py-20">
      <div className="mx-auto max-w-shell">
        <Heading className="reveal">
          Business <span className="text-accent">4.0</span> is a place for
        </Heading>

        <div className="mt-9 grid gap-5 md:mt-12 lg:grid-cols-[1fr_1.25fr] lg:gap-6">
          <div className="reveal">
            <div className="clay clay-white h-[300px] rounded-panel p-3.5 sm:h-[400px] lg:h-full">
              <CoverImage
                src="/images/gallery/2026-06-06/03.jpg"
                alt="Members talking at a Business 4.0 meetup"
                className="h-full w-full rounded-[20px]"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
            {PILLARS.map(({ label, note, Art, tone }) => (
              <div key={label} data-stagger className="reveal">
                <div className={`clay clay-press flex h-full items-center gap-4 rounded-card p-5 sm:flex-col sm:items-start sm:p-7 ${tone}`}>
                  <Art className="w-[60px] shrink-0 sm:w-[68px]" />
                  <div>
                    <h3 className="text-[21px] font-black tracking-[-0.02em] sm:text-[23px]">{label}</h3>
                    <p className="mt-1.5 text-[15.5px] leading-[1.6] text-[#3c4668]">{note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
