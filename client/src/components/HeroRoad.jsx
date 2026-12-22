import { useEffect, useRef, useState } from "react";

const OPTIONS = {
  length: 400,
  roadWidth: 10,
  islandWidth: 2,
  lanesPerRoad: 3,
  fov: 90,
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
  return (
    window.matchMedia("(min-width: 1024px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    "transferControlToOffscreen" in HTMLCanvasElement.prototype
  );
}

/** Calls back once the page has loaded and gone quiet. Returns a cancel. */
function whenSettled(callback) {
  let idle;
  const wait = () => {
    idle = window.requestIdleCallback
      ? requestIdleCallback(callback, { timeout: 2000 })
      : setTimeout(callback, 200);
  };
  if (document.readyState === "complete") wait();
  else window.addEventListener("load", wait, { once: true });

  return () => {
    window.removeEventListener("load", wait);
    if (window.cancelIdleCallback) cancelIdleCallback(idle);
    else clearTimeout(idle);
  };
}

/** Starts the road in a worker, so drawing it can't hold up the page. */
function startRoad(container, onReady) {
  const canvas = document.createElement("canvas");
  canvas.className = "h-full w-full";
  container.append(canvas);
  const offscreen = canvas.transferControlToOffscreen();

  const worker = new Worker(new URL("./heroRoad.worker.js", import.meta.url), {
    type: "module",
  });
  worker.onmessage = onReady;
  worker.postMessage(
    {
      type: "start",
      canvas: offscreen,
      width: container.offsetWidth,
      height: container.offsetHeight,
      options: OPTIONS,
    },
    [offscreen],
  );

  const resizing = new ResizeObserver(() => {
    const { offsetWidth: width, offsetHeight: height } = container;
    if (width && height) worker.postMessage({ type: "resize", width, height });
  });
  resizing.observe(container);

  const watching = new IntersectionObserver(
    ([entry]) => worker.postMessage({ type: "paused", value: !entry.isIntersecting }),
    { threshold: 0.05 },
  );
  watching.observe(container);

  let scrollTimer;
  const onScroll = () => {
    if (!scrollTimer) worker.postMessage({ type: "scrolling", value: true });
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      scrollTimer = null;
      worker.postMessage({ type: "scrolling", value: false });
    }, 200);
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  return () => {
    resizing.disconnect();
    watching.disconnect();
    window.removeEventListener("scroll", onScroll);
    clearTimeout(scrollTimer);
    worker.terminate();
    canvas.remove();
  };
}

/**
 * The moving road behind the hero. Desktop only, and never required.
 *
 * A still of the road's first frame shows with the headline. Once the page has
 * settled the live road starts behind it and fades in. If it can't run, the
 * still just stays. If OPTIONS or the seed in heroRoad.worker.js change,
 * hero-road.webp needs to be captured again.
 */
export default function HeroRoad() {
  const live = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canShowRoad()) return;
    let stop;
    const cancel = whenSettled(() => {
      stop = startRoad(live.current, () => setReady(true));
    });
    return () => {
      cancel();
      stop?.();
    };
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
      <div
        ref={live}
        data-road-live
        className={`absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}
      />
    </div>
  );
}
