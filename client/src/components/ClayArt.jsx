/* ---------------------------------------------------------------------------
   CLAY ART

   Little modelled objects: a calendar, a mug, a speech bubble. Each one is
   drawn from flat, rounded shapes, and the #clay filter below gives every
   shape its volume (lit top-left, shaded bottom-right) the same way the .clay
   utility does for boxes.

   <ClayDefs /> has to be on the page once. App.jsx does that.

   To add one: draw it in a 200x200 box from `Lump` pieces, one per part, so
   each part gets its own light. Anything flat (text, faces) goes outside.
   --------------------------------------------------------------------------- */
const BLUE = "#3f72f5";
const DEEP = "#2a55d8";
const SKY = "#bcd1ff";
const WHITE = "#f4f7ff";
const PEACH = "#ffb68f";
const BUTTER = "#ffd569";
const MINT = "#7fdcb3";
const ROSE = "#ff8fae";
const LILAC = "#bfaeff";
const INK = "#1b2447";

export function ClayDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <filter
          id="clay"
          filterUnits="userSpaceOnUse"
          x="-60"
          y="-60"
          width="330"
          height="330"
          colorInterpolationFilters="sRGB"
        >
          {/* The shape's own colour, darker, for the shaded side */}
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="0.8 0 0 0 0  0 0.7 0 0 0  0 0 0.92 0 0  0 0 0 1 0"
            result="dark"
          />

          {/* Bottom-right belly */}
          <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="soft" />
          <feOffset in="soft" dx="-4" dy="-6" result="lit" />
          <feComposite in="SourceAlpha" in2="lit" operator="out" result="belly" />
          <feComposite in="dark" in2="belly" operator="in" result="shade" />

          {/* Top-left sheen */}
          <feGaussianBlur in="SourceAlpha" stdDeviation="3.5" result="tight" />
          <feOffset in="tight" dx="3" dy="4" result="away" />
          <feComposite in="SourceAlpha" in2="away" operator="out" result="edge" />
          <feFlood floodColor="#fff" floodOpacity="0.55" />
          <feComposite in2="edge" operator="in" result="sheen" />

          {/* What it casts on whatever is behind it */}
          <feGaussianBlur in="SourceAlpha" stdDeviation="7" />
          <feOffset dx="0" dy="7" result="cast" />
          <feFlood floodColor="#2c4fc0" floodOpacity="0.18" />
          <feComposite in2="cast" operator="in" result="drop" />

          <feMerge>
            <feMergeNode in="drop" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="shade" />
            <feMergeNode in="sheen" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

const Lump = ({ children, ...props }) => (
  <g filter="url(#clay)" {...props}>
    {children}
  </g>
);

function Art({ className = "", children }) {
  return (
    <svg viewBox="-12 -8 228 228" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

/** A desk calendar. Give it a day and month and it shows the real date. */
export function CalendarArt({ day, month, className }) {
  return (
    <Art className={className}>
      <Lump>
        <rect x="22" y="34" width="156" height="146" rx="34" fill={WHITE} />
      </Lump>
      <Lump>
        <path d="M22 84V68a34 34 0 0 1 34-34h88a34 34 0 0 1 34 34v16z" fill={BLUE} />
      </Lump>
      <Lump>
        <rect x="58" y="16" width="17" height="42" rx="8.5" fill={SKY} />
      </Lump>
      <Lump>
        <rect x="125" y="16" width="17" height="42" rx="8.5" fill={SKY} />
      </Lump>
      {day ? (
        <g textAnchor="middle" fontFamily="var(--font-display)" fontWeight="900">
          <text x="100" y="75" fontSize="19" letterSpacing="2.5" fill="#fff">
            {month?.toUpperCase()}
          </text>
          <text x="100" y="156" fontSize="68" letterSpacing="-3" fill={INK}>
            {day}
          </text>
        </g>
      ) : (
        <g>
          {[62, 100, 138].map((x) => (
            <circle key={x} cx={x} cy="112" r="10" fill={SKY} />
          ))}
          <circle cx="62" cy="146" r="10" fill={SKY} />
          <circle cx="138" cy="146" r="10" fill={SKY} />
          <Lump>
            <circle cx="100" cy="146" r="15" fill={ROSE} />
          </Lump>
        </g>
      )}
    </Art>
  );
}

export function ChatArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <path
          d="M92 72h64a30 30 0 0 1 30 30v26a30 30 0 0 1-22 29v19c0 6-6 7-10 3l-20-20H92a30 30 0 0 1-30-30v-27a30 30 0 0 1 30-30z"
          fill={PEACH}
        />
      </Lump>
      <Lump>
        <path
          d="M46 20h78a32 32 0 0 1 32 32v24a32 32 0 0 1-32 32H78l-24 24c-4 4-11 2-11-4v-20A32 32 0 0 1 14 76V52a32 32 0 0 1 32-32z"
          fill={BLUE}
        />
      </Lump>
      {[56, 85, 114].map((x) => (
        <Lump key={x}>
          <circle cx={x} cy="64" r="9.5" fill="#fff" />
        </Lump>
      ))}
    </Art>
  );
}

export function BulbArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <rect x="76" y="140" width="48" height="40" rx="16" fill={BLUE} />
      </Lump>
      <Lump>
        <path
          d="M100 18a60 60 0 0 1 36 108c-6 5-8 10-8 16v3a7 7 0 0 1-7 7H79a7 7 0 0 1-7-7v-3c0-6-2-11-8-16a60 60 0 0 1 36-108z"
          fill={BUTTER}
        />
      </Lump>
      <path
        d="M84 98l10 12 6-8 6 8 10-12"
        fill="none"
        stroke="#fff"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Art>
  );
}

export function ChartArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <rect x="24" y="112" width="42" height="66" rx="18" fill={SKY} />
      </Lump>
      <Lump>
        <rect x="79" y="76" width="42" height="102" rx="18" fill={MINT} />
      </Lump>
      <Lump>
        <rect x="134" y="26" width="42" height="152" rx="18" fill={BLUE} />
      </Lump>
    </Art>
  );
}

export function CompassArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <circle cx="100" cy="104" r="78" fill={LILAC} />
      </Lump>
      <Lump>
        <circle cx="100" cy="104" r="55" fill={WHITE} />
      </Lump>
      <Lump transform="rotate(38 100 104)">
        <path d="M100 56c4 0 7 3 8 6l9 42H83l9-42c1-3 4-6 8-6z" fill={ROSE} />
        <path d="M100 152c4 0 7-3 8-6l9-42H83l9 42c1 3 4 6 8 6z" fill={BLUE} />
      </Lump>
      <circle cx="100" cy="104" r="7" fill="#fff" />
    </Art>
  );
}

export function LifebuoyArt({ className }) {
  // A thick ring in quarters: circumference of r=54 is 339.3, so 84.8 each.
  return (
    <Art className={className}>
      <Lump>
        <circle cx="100" cy="102" r="54" fill="none" stroke={WHITE} strokeWidth="48" />
        <circle
          cx="100"
          cy="102"
          r="54"
          fill="none"
          stroke={ROSE}
          strokeWidth="48"
          strokeDasharray="42.4 42.4"
          strokeDashoffset="21.2"
        />
      </Lump>
    </Art>
  );
}

export function TicketArt({ className }) {
  return (
    <Art className={className}>
      <Lump transform="rotate(-12 100 100)">
        <path
          d="M34 50h132a18 18 0 0 1 18 18v14a19 19 0 0 0 0 38v14a18 18 0 0 1-18 18H34a18 18 0 0 1-18-18v-14a19 19 0 0 0 0-38V68a18 18 0 0 1 18-18z"
          fill={PEACH}
        />
      </Lump>
      <g transform="rotate(-12 100 100)">
        <path
          d="M130 64v76"
          stroke="#fff"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="1 14"
        />
        <Lump>
          <path
            d="M80 74l8 17 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </Lump>
      </g>
    </Art>
  );
}

export function EnvelopeArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <rect x="16" y="48" width="168" height="118" rx="30" fill={SKY} />
      </Lump>
      <Lump>
        <path
          d="M30 58c5-7 12-10 20-10h100c8 0 15 3 20 10 3 5 2 10-3 14l-52 40c-9 7-21 7-30 0L33 72c-5-4-6-9-3-14z"
          fill={WHITE}
        />
      </Lump>
      <Lump>
        <circle cx="166" cy="50" r="20" fill={ROSE} />
      </Lump>
    </Art>
  );
}

export function MugArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <path
          d="M136 92h14a26 26 0 0 1 0 52h-14"
          fill="none"
          stroke={BLUE}
          strokeWidth="17"
          strokeLinecap="round"
        />
      </Lump>
      <Lump>
        <path d="M30 70h112v74a36 36 0 0 1-36 36H66a36 36 0 0 1-36-36z" fill={BLUE} />
      </Lump>
      <Lump>
        <ellipse cx="86" cy="70" rx="56" ry="17" fill={WHITE} />
      </Lump>
      <ellipse cx="86" cy="71" rx="43" ry="10" fill="#a8693f" />
      <g fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round">
        <path d="M68 44c-7-8 7-14 0-24" />
        <path d="M98 40c-7-8 7-14 0-24" />
      </g>
    </Art>
  );
}

export function PinArt({ className }) {
  return (
    <Art className={className}>
      <ellipse cx="102" cy="184" rx="34" ry="8" fill={DEEP} opacity="0.18" />
      <Lump>
        <path
          d="M100 16a60 60 0 0 1 60 60c0 38-34 72-51 100-4 7-14 7-18 0-17-28-51-62-51-100a60 60 0 0 1 60-60z"
          fill={ROSE}
        />
      </Lump>
      <Lump>
        <circle cx="100" cy="76" r="25" fill="#fff" />
      </Lump>
    </Art>
  );
}

export function HeartArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <path
          d="M100 172c-8 0-76-42-76-92a42 42 0 0 1 76-25 42 42 0 0 1 76 25c0 50-68 92-76 92z"
          fill={ROSE}
        />
      </Lump>
    </Art>
  );
}

export function CameraArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <path d="M68 40h64a14 14 0 0 1 13 9l8 21H47l8-21a14 14 0 0 1 13-9z" fill={DEEP} />
      </Lump>
      <Lump>
        <rect x="14" y="60" width="172" height="112" rx="32" fill={BLUE} />
      </Lump>
      <Lump>
        <circle cx="100" cy="116" r="42" fill={WHITE} />
      </Lump>
      <Lump>
        <circle cx="100" cy="116" r="25" fill={LILAC} />
      </Lump>
      <Lump>
        <circle cx="160" cy="84" r="9" fill={BUTTER} />
      </Lump>
    </Art>
  );
}

export function CoinArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <circle cx="100" cy="102" r="76" fill={BUTTER} />
      </Lump>
      <Lump>
        <circle cx="100" cy="102" r="54" fill="#ffc23d" />
      </Lump>
      <path
        d="M80 78h40M80 94h40M80 78h12c22 0 22 32 0 32H80l28 26"
        fill="none"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Art>
  );
}

/** Three members of the room, shoulder to shoulder. */
export function PeopleArt({ className }) {
  return (
    <Art className={className}>
      <Lump>
        <path d="M8 164a34 34 0 0 1 68 0v6a10 10 0 0 1-10 10H18a10 10 0 0 1-10-10z" fill={MINT} />
      </Lump>
      <Lump>
        <circle cx="42" cy="102" r="23" fill={MINT} />
      </Lump>
      <Lump>
        <path
          d="M124 164a34 34 0 0 1 68 0v6a10 10 0 0 1-10 10h-48a10 10 0 0 1-10-10z"
          fill={PEACH}
        />
      </Lump>
      <Lump>
        <circle cx="158" cy="102" r="23" fill={PEACH} />
      </Lump>
      <Lump>
        <path
          d="M52 154a48 48 0 0 1 96 0v14a14 14 0 0 1-14 14H66a14 14 0 0 1-14-14z"
          fill={BLUE}
        />
      </Lump>
      <Lump>
        <circle cx="100" cy="68" r="32" fill={BLUE} />
      </Lump>
      <g fill="#fff">
        <circle cx="90" cy="66" r="4" />
        <circle cx="110" cy="66" r="4" />
      </g>
      <path d="M91 79c5 6 13 6 18 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </Art>
  );
}
