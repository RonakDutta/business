import { useState } from "react";
import { initials, toneFor } from "../lib/tones.js";

/** A face, or a lump of coloured clay with their initials on it. */
export default function Avatar({ person, size = 48, className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const src = person.avatar || person.image;
  const box = { width: size, height: size };

  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        style={box}
        onError={() => setFailedSrc(src)}
        className={`shrink-0 rounded-full border-2 border-white object-cover ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{ ...box, fontSize: Math.max(10, size * 0.36) }}
      className={`clay-sm grid shrink-0 place-items-center rounded-full font-display font-black text-ink ${toneFor(person.name)} ${className}`}
    >
      {initials(person.name) || "?"}
    </span>
  );
}
