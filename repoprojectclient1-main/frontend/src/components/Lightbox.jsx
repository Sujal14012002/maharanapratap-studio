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

  const description = (photo.description || "").trim();

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex flex-col"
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

      {/* Image area (takes all remaining height) */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4">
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

        <img
          src={mediaUrl(photo.imageUrl)}
          alt={photo.title}
          onClick={(e) => e.stopPropagation()}
          className="max-w-full max-h-full w-auto h-auto object-contain select-none"
        />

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

      {/* Caption: title, category, description (scrolls if long) */}
      <div
        className="shrink-0 bg-black/90 border-t border-white/10 px-4 py-3 sm:py-4 text-center max-h-[38vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-display text-lg sm:text-xl text-ivory break-words">{photo.title}</p>
        <p className="text-gold text-xs tracking-widest mt-1">{photo.category}</p>

        {description && (
          <p className="text-ivory/70 text-sm sm:text-base leading-relaxed mt-3 max-w-3xl mx-auto whitespace-pre-line break-words">
            {description}
          </p>
        )}

        <p className="text-ivory/40 text-[11px] mt-2">
          {index + 1} / {photos.length}
        </p>
      </div>
    </div>
  );
}