import AlbumCard from "../components/AlbumCard.jsx";
import { CameraArt } from "../components/ClayArt.jsx";
import { AlbumCardSkeleton } from "../components/ServerLoader.jsx";
import { EmptyState, PageHeader } from "../components/ui.jsx";
import { useEvents } from "../context/EventsContext.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

export default function GalleryPage() {
  const { albums, ready } = useEvents();
  const totalPhotos = albums.reduce((total, album) => total + album.count, 0);
  usePageTitle("Gallery");

  return (
    <section className="mx-auto max-w-shell px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pt-10">
      <PageHeader title="Gallery" art={CameraArt}>
        {totalPhotos > 0
          ? `${totalPhotos} photos from ${albums.length} meetups. Pick a Saturday to see the full set.`
          : "Photos from the room, one album per Saturday."}
      </PageHeader>

      <div className="mt-10">
        {!ready ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AlbumCardSkeleton />
            <AlbumCardSkeleton />
            <AlbumCardSkeleton />
          </div>
        ) : albums.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        ) : (
          <EmptyState art={CameraArt} title="No photos yet">
            Pictures from the meetups will show up here.
          </EmptyState>
        )}
      </div>
    </section>
  );
}
