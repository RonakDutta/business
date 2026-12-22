import Spinner from "./Spinner.jsx";

/** Stands in for a block of content while it loads. */
export function ServerLoader({ message = "Loading", className = "" }) {
  return (
    <div
      className={`clay clay-white flex flex-col items-center justify-center gap-4 rounded-panel px-6 py-16 text-center ${className}`}
    >
      <Spinner className="h-9 w-9 text-accent [border-width:4px]" />
      <p className="font-display text-[17px] font-extrabold text-muted">{message}</p>
    </div>
  );
}

const Bone = ({ className }) => <div className={`rounded-full bg-[#dbe4fa] ${className}`} />;

export function EventCardSkeleton() {
  return (
    <div aria-hidden="true" className="clay clay-white animate-pulse rounded-card p-3">
      <Bone className="h-[190px] rounded-[14px]" />
      <div className="flex flex-col gap-3 p-4">
        <Bone className="h-5 w-3/4" />
        <Bone className="h-4 w-1/2" />
        <Bone className="mt-3 h-12 w-full" />
      </div>
    </div>
  );
}

export function AlbumCardSkeleton() {
  return (
    <div aria-hidden="true" className="clay clay-white animate-pulse rounded-card p-3">
      <Bone className="h-[230px] rounded-[14px]" />
      <div className="flex flex-col gap-3 p-4">
        <Bone className="h-5 w-2/3" />
        <Bone className="h-4 w-1/3" />
      </div>
    </div>
  );
}
