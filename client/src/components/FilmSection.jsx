/** Turns a YouTube or Vimeo link into the address that can be embedded. */
function embedUrl(url) {
  const youtube = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;

  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  return null;
}

/**
 * The community film, across the top of the home page. It shows once a link is
 * set in the organiser console, under Settings.
 */
export default function FilmSection({ url }) {
  if (!url) return null;
  const embed = embedUrl(url);

  return (
    <section className="px-3 pt-6 sm:px-5" aria-label="The Business 4.0 film">
      <div className="clay clay-white mx-auto max-w-shell rounded-[22px] p-3 sm:rounded-panel sm:p-4">
        <div className="aspect-video overflow-hidden rounded-[16px] bg-ink sm:rounded-[20px]">
          {embed ? (
            <iframe
              src={embed}
              title="The Business 4.0 film"
              loading="lazy"
              allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="h-full w-full"
            />
          ) : (
            <video src={url} controls playsInline preload="metadata" className="h-full w-full object-cover" />
          )}
        </div>
      </div>
    </section>
  );
}
