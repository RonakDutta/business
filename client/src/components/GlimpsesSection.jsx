import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CameraArt } from "./ClayArt.jsx";
import CoverImage from "./CoverImage.jsx";
import { ServerLoader } from "./ServerLoader.jsx";
import { EmptyState, Heading } from "./ui.jsx";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { shortDate } from "../lib/format.js";

const CHANGE_EVERY = 6000;

// One wide photo from a past meetup with the details beside it, and arrows to
// step through the others.
export default function GlimpsesSection() {
  const { ready, albums } = useEvents();
  const { venue } = useSite();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const album = albums[index % Math.max(albums.length, 1)];
  const step = (by) => setIndex((current) => (current + by + albums.length) % albums.length);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (albums.length < 2 || paused || still) return;

    const timer = setTimeout(
      () => setIndex((current) => (current + 1) % albums.length),
      CHANGE_EVERY,
    );
    return () => clearTimeout(timer);
  }, [albums.length, paused, index]);

  return (
    <section id="gallery" className="px-3 py-14 sm:px-6 md:px-10 md:py-20">
      <div className="mx-auto max-w-shell">
        <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-4 px-2 sm:px-0 md:mb-10">
          <Heading>From the past meetups</Heading>
          <Link to="/gallery" className="btn btn-white">
            Whole gallery
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        {!ready ? (
          <ServerLoader message="Getting the photos" />
        ) : !album ? (
          <EmptyState art={CameraArt} title="No photos yet">
            Pictures from the meetups will show up here.
          </EmptyState>
        ) : (
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="clay clay-white grid gap-6 rounded-[22px] p-4 sm:rounded-panel sm:p-5 lg:grid-cols-[1.5fr_1fr] lg:gap-10"
          >
            <Link
              to={`/gallery/${album.id}`}
              aria-label={`Photos from ${shortDate(album.id)}`}
              className="block h-[250px] overflow-hidden rounded-[16px] sm:h-[400px] sm:rounded-[20px] lg:h-[480px]"
            >
              <CoverImage
                key={album.id}
                src={album.photos[0].src}
                alt={album.photos[0].alt}
                className="menu-pop h-full w-full"
              />
            </Link>

            <div className="flex flex-col justify-center gap-7 px-2 pb-3 sm:px-4 lg:pl-0">
              <div>
                <h3 className="text-[30px] font-black leading-[1.1] tracking-[-0.025em] sm:text-[38px]">
                  {shortDate(album.id)}
                </h3>
                <p className="mt-3 text-[16.5px] leading-[1.7] text-muted">
                  {album.count} {album.count === 1 ? "photo" : "photos"} from {venue.shortName}.
                </p>
              </div>

              {/* The rest of the roll, small */}
              {album.photos.length > 1 && (
                <div className="grid grid-cols-3 gap-3">
                  {album.photos.slice(1, 4).map((photo) => (
                    <div key={photo.id} className="clay-sm clay-white rounded-[14px] p-1.5">
                      <CoverImage src={photo.src} alt="" className="aspect-square rounded-[10px]" />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <Link to={`/gallery/${album.id}`} className="btn btn-primary">
                  Open the album
                </Link>
                {albums.length > 1 && (
                  <div className="flex gap-2.5">
                    <button type="button" onClick={() => step(-1)} aria-label="Previous meetup" className="btn btn-white h-12 w-12 p-0">
                      <ArrowLeftIcon className="h-5 w-5" />
                    </button>
                    <button type="button" onClick={() => step(1)} aria-label="Next meetup" className="btn btn-white h-12 w-12 p-0">
                      <ArrowRightIcon className="h-5 w-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
