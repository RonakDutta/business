import { MetroIcon, WalkIcon, ExitIcon } from "./icons.jsx";

/**
 * The way from the metro, as three steps. The exit gate is the bit people get
 * wrong, so it is a step of its own.
 */
export default function MetroRoute({ metro, className = "" }) {
  if (!metro?.station) return null;

  const steps = [
    { icon: MetroIcon, label: `${metro.station} metro`, tone: "clay-sky" },
    { icon: ExitIcon, label: `Take exit ${metro.exit}`, tone: "clay-butter" },
    { icon: WalkIcon, label: `${metro.walk} to ${metro.walkTo}`, tone: "clay-mint" },
  ].filter((step) => !step.label.includes("undefined"));

  return (
    <ol className={`relative flex flex-col gap-5 ${className}`}>
      <span
        aria-hidden="true"
        className="absolute bottom-6 left-[22px] top-6 w-1 rounded-full bg-[#d3defa]"
      />
      {steps.map((step) => (
        <li key={step.label} className="relative flex items-center gap-4">
          <span className={`clay-sm grid h-12 w-12 shrink-0 place-items-center rounded-[12px] ${step.tone}`}>
            <step.icon className="h-[22px] w-[22px]" />
          </span>
          <span className="font-display text-[17px] font-extrabold leading-snug">{step.label}</span>
        </li>
      ))}
    </ol>
  );
}
