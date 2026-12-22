import { lazy, Suspense, useEffect, useState } from "react";

// three.js is most of the site's JavaScript, so it only downloads on screens
// that will actually show the road.
const Hyperspeed = lazy(() => import("./Hyperspeed.jsx"));

const OPTIONS = {
  distortion: "turbulentDistortion",
  length: 400,
  roadWidth: 10,
  islandWidth: 2,
  lanesPerRoad: 3,
  fov: 90,
  fovSpeedUp: 150,
  speedUp: 2,
  carLightsFade: 0.4,
  totalSideLightSticks: 20,
  lightPairsPerRoadWay: 40,
  shoulderLinesWidthPercentage: 0.05,
  brokenLinesWidthPercentage: 0.1,
  brokenLinesLengthPercentage: 0.5,
  lightStickWidth: [0.12, 0.5],
  lightStickHeight: [1.3, 1.7],
  movingAwaySpeed: [60, 80],
  movingCloserSpeed: [-120, -160],
  carLightsLength: [12, 80],
  carLightsRadius: [0.05, 0.14],
  carWidthPercentage: [0.3, 0.5],
  carShiftX: [-0.8, 0.8],
  carFloorSeparation: [0, 5],
  // The sky matches --color-canvas, so it has no visible edge.
  colors: {
    roadColor: 0xe9effc,
    islandColor: 0xdbe5fb,
    background: 0xeef2fb,
    shoulderLines: 0x2563eb,
    brokenLines: 0x3b82f6,
    leftCars: [0x2563eb, 0x3b82f6, 0x60a5fa],
    rightCars: [0x1d4ed8, 0x2563eb, 0x93c5fd],
    sticks: 0x2563eb,
  },
};

function canShowRoad() {
  if (!window.matchMedia("(min-width: 1024px)").matches) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/**
 * The moving road behind the hero. Desktop only, and never required.
 *
 * three.js takes a moment to arrive, so a still of the road's first frame holds
 * the space and the live one fades in over it. If OPTIONS or the seed in
 * Hyperspeed.jsx change, hero-road.webp needs to be captured again.
 */
export default function HeroRoad() {
  const [show, setShow] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (canShowRoad()) setShow(true);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 hidden opacity-80 [mask-composite:intersect] [mask-image:linear-gradient(#000_65%,transparent),linear-gradient(90deg,rgb(0_0_0/0.3)_30%,#000_52%)] lg:block motion-reduce:hidden"
    >
      {/* A <source> rather than a plain src, so phones never download it. */}
      <picture>
        <source
          media="(min-width: 1024px) and (prefers-reduced-motion: no-preference)"
          srcSet="/images/hero-road.webp"
        />
        <img
          data-road-still
          alt=""
          fetchPriority="high"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-0" : ""}`}
        />
      </picture>
      {show && (
        <div
          data-road-live
          className={`absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}
        >
          <Suspense fallback={null}>
            <Hyperspeed effectOptions={OPTIONS} onReady={() => setReady(true)} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
