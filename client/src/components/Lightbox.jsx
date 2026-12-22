import { useCallback, useEffect, useRef } from "react";
import CoverImage from "./CoverImage.jsx";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "./icons.jsx";

/**
 * Fullscreen photo viewer. Arrow keys / Esc, click backdrop to close.
 * Locks body scroll while open and restores focus to the trigger on close.
 */
export default function Lightbox({ photos, index, onClose, onPrev, onNext }) {
  const closeRef = useRef(null);
  const restoreTo = useRef(null);

  const open = index !== null && index >= 0;

  const onKey = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    },
    [onClose, onPrev, onNext]
  );

  useEffect(() => {
    if (!open) return;

    restoreTo.current = document.activeElement;
    closeRef.current?.focus();

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      restoreTo.current?.focus?.();
    };
  }, [open, onKey]);

  if (!open) return null;

  const photo = photos[index];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#141b38]/90 p-3 sm:p-6"
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="btn btn-white absolute right-4 top-4 z-10 h-12 w-12 p-0"
      >
        <CloseIcon className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label="Previous photo"
        className="btn btn-white absolute bottom-5 left-[calc(50%-88px)] z-10 h-13 w-13 p-0 md:bottom-auto md:left-6"
      >
        <ArrowLeftIcon className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label="Next photo"
        className="btn btn-white absolute bottom-5 right-[calc(50%-88px)] z-10 h-13 w-13 p-0 md:bottom-auto md:right-6"
      >
        <ArrowRightIcon className="h-5 w-5" />
      </button>

      {/* stopPropagation so clicking the photo itself doesn't close */}
      <figure
        onClick={(e) => e.stopPropagation()}
        className="clay clay-white max-w-[1080px] rounded-[20px] p-2.5 sm:rounded-[24px] sm:p-4"
      >
        {/* The whole photo, whatever its shape, never cropped */}
        <CoverImage
          key={photo.src}
          src={photo.src}
          alt={photo.alt || ""}
          label="This photo didn't load"
          loading="eager"
          className="h-auto max-h-[68vh] min-h-[160px] w-auto min-w-[220px] max-w-full rounded-[14px] !object-contain sm:rounded-[16px]"
        />
        <figcaption className="pt-2.5 text-center font-display text-[15px] font-extrabold text-muted">
          {index + 1} of {photos.length}
        </figcaption>
      </figure>
    </div>
  );
}
