import { Link } from "react-router-dom";
import CoverImage from "./CoverImage.jsx";
import DateChip from "./DateChip.jsx";
import { shortDate } from "../lib/format.js";

/** An album in the gallery: a print with a white clay border. */
export default function AlbumCard({ album }) {
  return (
    <div data-stagger className="reveal">
      <Link to={`/gallery/${album.id}`} className="clay clay-white clay-press group block rounded-card p-3">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[14px]">
          <CoverImage
            src={album.photos[0]?.src || album.cover}
            className="h-full w-full transition-[scale] duration-[600ms] ease-smooth group-hover:scale-[1.05]"
          />
          <DateChip date={album.id} className="absolute left-3 top-3" />
        </div>
        <div className="flex items-center justify-between gap-3 px-3 pb-2 pt-4">
          <span className="font-display text-[19px] font-black tracking-[-0.01em]">{shortDate(album.id)}</span>
          <span className="text-[14.5px] font-semibold text-muted">
            {album.count} {album.count === 1 ? "photo" : "photos"}
          </span>
        </div>
      </Link>
    </div>
  );
}
