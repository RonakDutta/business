import { useState } from "react";

/**
 * A photo, or a plain blue tile if it is missing or broken. Every photo on the
 * site goes through this.
 */
export default function CoverImage({
  src,
  alt = "",
  label = "",
  className = "",
  loading = "lazy",
}) {
  // Remember WHICH src failed, not just that one did, so a new src always gets
  // its own chance.
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = Boolean(src) && failedSrc === src;

  if (!src || failed) {
    return (
      <div
        className={`placeholder-tile flex items-center justify-center px-4 text-center text-[13px] font-semibold text-subtle ${className}`}
      >
        {label}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailedSrc(src)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
