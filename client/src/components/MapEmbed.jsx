import { mapEmbedUrl, mapsUrl } from "../lib/format.js";
import { ArrowUpRightIcon } from "./icons.jsx";

/**
 * The map, with a button that opens it in Google Maps for directions.
 *
 * Without an API key this uses maps.google.com/?output=embed, which works but
 * is undocumented. Set VITE_GOOGLE_MAPS_API_KEY (see .env.example) to use the
 * official one.
 */
export default function MapEmbed({ location, className = "" }) {
  const src = mapEmbedUrl(location);
  if (!src) return null;

  return (
    <div className={`clay clay-white relative rounded-card p-3 ${className}`}>
      <iframe
        src={src}
        title={`Map showing ${location.name}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="block h-full min-h-[280px] w-full rounded-[14px] border-0 bg-[#dfe8fd]"
      />
      <a
        href={mapsUrl(location)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-sm btn-primary absolute bottom-6 left-6"
      >
        Get directions
        <ArrowUpRightIcon className="h-4 w-4" />
      </a>
    </div>
  );
}
