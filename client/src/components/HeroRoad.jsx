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

/** The moving road behind the hero. Desktop only, and never required. */
export default function HeroRoad() {
  const [show, setShow] = useState(false);

  // After the first paint, so the headline never waits for it.
  useEffect(() => {
    if (!canShowRoad()) return;
    const timer = setTimeout(() => setShow(true), 400);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 opacity-80 [mask-composite:intersect] [mask-image:linear-gradient(#000_65%,transparent),linear-gradient(90deg,rgb(0_0_0/0.3)_30%,#000_52%)]"
    >
      <Suspense fallback={null}>
        <Hyperspeed effectOptions={OPTIONS} />
      </Suspense>
    </div>
  );
}
