import { mediaUrl } from "../utils/media";
import { useEffect, useCallback } from "react";

export default function Lightbox({ photos, index, onClose, onNavigate }) {
  const photo = photos[index];

  const handleKey = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate((index + 1) % photos.length);
      if (e.key === "ArrowLeft") onNavigate((index - 1 + photos.length) % photos.length);
    },
    [index, photos.length, onClose, onNavigate]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [handleKey]);

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
      style={{ height: "100dvh" }}
      onClick={onClose}
    >
      {/* Close */}
      <button
        className="absolute top-3 right-3 md:top-5 md:right-6 z-20 h-11 w-11 flex items-center justify-center rounded-full bg-black/50 text-ivory/80 hover:text-gold text-3xl leading-none"
        onClick={onClose}
        aria-label="Close"
      >
        &times;
      </button>

      {/* Previous */}
      <button
        className="absolute left-1 md:left-6 z-20 h-12 w-12 flex items-center justify-center rounded-full bg-black/40 text-ivory/80 hover:text-gold text-4xl"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate((index - 1 + photos.length) % photos.length);
        }}
        aria-label="Previous"
      >
        &#8249;
      </button>

      {/* Full-screen image */}
      <img
        src={mediaUrl(photo.imageUrl)}
        alt={photo.title}
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-full w-auto h-auto object-contain select-none"
        style={{ maxHeight: "100dvh", maxWidth: "100vw" }}
      />

      {/* Caption overlay at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 z-10 px-4 pb-4 pt-10 text-center bg-gradient-to-t from-black/80 to-transparent pointer-events-none">
        <p className="font-display text-lg md:text-xl text-ivory">{photo.title}</p>
        <p className="text-gold text-xs tracking-widest mt-1">{photo.category}</p>
        <p className="text-ivory/40 text-[11px] mt-1">
          {index + 1} / {photos.length}
        </p>
      </div>

      {/* Next */}
      <button
        className="absolute right-1 md:right-6 z-20 h-12 w-12 flex items-center justify-center rounded-full bg-black/40 text-ivory/80 hover:text-gold text-4xl"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate((index + 1) % photos.length);
        }}
        aria-label="Next"
      >
        &#8250;
      </button>
    </div>
  );
}