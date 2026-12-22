import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import CoverImage from "../components/CoverImage.jsx";
import Lightbox from "../components/Lightbox.jsx";
import { ServerLoader } from "../components/ServerLoader.jsx";
import { PageHeader } from "../components/ui.jsx";
import NotFound from "./NotFound.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { shortDate } from "../lib/format.js";

export default function AlbumDetail() {
  const { id } = useParams();
  const { getAlbumById, ready } = useEvents();
  const album = getAlbumById(id);
  const [open, setOpen] = useState(null);
  usePageTitle(album ? `Photos, ${shortDate(album.id)}` : "Photos");

  if (!ready) {
    return (
      <div className="mx-auto max-w-shell px-4 pt-10 sm:px-6 md:px-10">
        <ServerLoader message="Getting the photos" />
      </div>
    );
  }
  if (!album) return <NotFound />;

  const total = album.photos.length;

  return (
    <section className="mx-auto max-w-shell px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pt-10">
      <PageHeader title={shortDate(album.id)} back={{ to: "/gallery", label: "All albums" }}>
        {album.place}
      </PageHeader>
      <Link to={`/events/${album.id}`} className="btn btn-primary mt-6">
        About this meetup
      </Link>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3">
        {album.photos.map((photo, index) => (
          <div key={photo.id} data-stagger className="reveal">
            <button
              type="button"
              onClick={() => setOpen(index)}
              aria-label={`Open photo ${index + 1} of ${total}`}
              className="clay clay-white clay-press block w-full rounded-[16px] p-2 sm:rounded-card sm:p-2.5"
            >
              <CoverImage
                src={photo.src}
                alt={photo.alt}
                className="aspect-[4/3] w-full rounded-[13px] sm:rounded-[14px]"
              />
            </button>
          </div>
        ))}
      </div>

      <Lightbox
        photos={album.photos}
        index={open}
        onClose={() => setOpen(null)}
        onPrev={() => setOpen((index) => (index - 1 + total) % total)}
        onNext={() => setOpen((index) => (index + 1) % total)}
      />
    </section>
  );
}
