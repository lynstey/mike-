import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";
import { Stay } from "@/src/types/stay";
import { formatKES } from "@/src/lib/currency";
import { useMakaoStore } from "@/src/lib/store";
import { StayImage } from "@/src/components/StayImage";
import { cn } from "@/src/lib/utils";

interface StayCardProps {
  stay: Stay;
  priority?: boolean;
}

export function StayCard({ stay, priority = false }: StayCardProps) {
  const { isSaved, toggleSaved } = useMakaoStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const saved = isSaved(stay.id);

  const totalSlides = stay.images.length;
  const activeImage = stay.images[slideIndex] ?? stay.images[0];

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSlideIndex((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSlideIndex((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  const handleToggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSaved(stay.id, stay.name);
  };

  return (
    <article className="group flex flex-col">
      <Link
        to={`/stays/${stay.slug}`}
        className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-muted transition-transform duration-200 group-hover:-translate-y-0.5">
          <StayImage
            src={activeImage.url}
            alt={activeImage.alt}
            priority={priority}
            className="transition-transform duration-300 group-hover:scale-[1.02]"
          />

          <button
            type="button"
            onClick={handleToggleSave}
            aria-label={saved ? `Remove ${stay.name} from saved stays` : `Save ${stay.name}`}
            aria-pressed={saved}
            className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-foreground shadow-xs backdrop-blur-xs transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                saved ? "fill-primary text-primary" : "text-foreground"
              )}
            />
          </button>

          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous photo"
                className="absolute left-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground opacity-0 shadow-xs transition-opacity duration-150 hover:bg-card group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next photo"
                className="absolute right-2.5 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground opacity-0 shadow-xs transition-opacity duration-150 hover:bg-card group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <div className="pointer-events-none absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
                {stay.images.map((_, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      idx === slideIndex ? "w-4 bg-card" : "w-1.5 bg-card/65"
                    )}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold leading-snug text-foreground line-clamp-1">
              {stay.name}
            </h3>
            <div className="flex items-center gap-1 text-sm font-medium text-foreground shrink-0 tabular-nums">
              <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
              <span>{stay.rating.toFixed(2)}</span>
              <span className="text-muted-foreground font-normal">({stay.reviewCount})</span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-1">
            {stay.town}, {stay.county} <span aria-hidden="true">·</span> {stay.type}
          </p>

          <p className="mt-0.5 text-[15px] text-foreground tabular-nums">
            <span className="font-semibold">{formatKES(stay.pricePerNight)}</span>{" "}
            <span className="text-muted-foreground">/ night</span>
          </p>
        </div>
      </Link>
    </article>
  );
}
