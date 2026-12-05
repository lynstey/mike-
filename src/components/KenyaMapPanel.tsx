import { useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Star } from "lucide-react";
import { Stay } from "@/src/types/stay";
import { formatKES } from "@/src/lib/currency";
import { StayImage } from "@/src/components/StayImage";
import { cn } from "@/src/lib/utils";

interface KenyaMapPanelProps {
  stays: Stay[];
  selectedId?: string;
  heightClass?: string;
}

// Project Kenya lat (-4.8 to 4.5) and lng (33.9 to 41.9) onto normalized SVG percentages
function projectToPercent(lat: number, lng: number) {
  const minLng = 33.8;
  const maxLng = 41.6;
  const minLat = -4.7;
  const maxLat = 1.6;

  const x = ((lng - minLng) / (maxLng - minLng)) * 78 + 11;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 76 + 12;
  return {
    x: Math.max(8, Math.min(92, x)),
    y: Math.max(10, Math.min(90, y)),
  };
}

export function KenyaMapPanel({
  stays,
  selectedId,
  heightClass = "h-[460px]",
}: KenyaMapPanelProps) {
  const [activeStayId, setActiveStayId] = useState<string>(selectedId ?? stays[0]?.id ?? "");
  const activeStay = stays.find((s) => s.id === activeStayId) ?? stays[0];

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-xl border border-border bg-secondary/45",
        heightClass
      )}
    >
      {/* Stylized Kenya geographic contour */}
      <svg
        viewBox="0 0 800 560"
        className="h-full w-full select-none"
        aria-label="Interactive map of stays across Kenya"
      >
        <defs>
          <pattern id="grid-kenya" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="800" height="560" fill="url(#grid-kenya)" className="text-foreground" />

        {/* Stylized Kenyan landmass outline */}
        <path
          d="M 145 120 L 245 75 L 405 68 L 570 95 L 675 180 L 660 280 L 585 375 L 510 475 L 420 495 L 330 430 L 215 390 L 135 280 L 118 190 Z"
          fill="var(--color-card)"
          stroke="var(--color-border)"
          strokeWidth="2"
        />

        {/* Rift Valley & Indian Ocean labels */}
        <text x="275" y="255" className="fill-muted-foreground text-[11px] font-medium" opacity="0.7">
          Rift Valley Highlands
        </text>
        <text x="605" y="425" className="fill-muted-foreground text-[11px] font-medium" opacity="0.7">
          Indian Ocean
        </text>
        <text x="90" y="295" className="fill-muted-foreground text-[11px] font-medium" opacity="0.7">
          Lake Victoria
        </text>
      </svg>

      {/* Price pins */}
      {stays.map((stay) => {
        const pos = projectToPercent(stay.coordinates.lat, stay.coordinates.lng);
        const isActive = activeStay?.id === stay.id;

        return (
          <button
            key={stay.id}
            type="button"
            onClick={() => setActiveStayId(stay.id)}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums shadow-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "z-20 scale-105 border-primary bg-primary text-primary-foreground"
                : "z-10 border-border bg-card text-foreground hover:border-foreground/40"
            )}
          >
            {formatKES(stay.pricePerNight)}
          </button>
        );
      })}

      {/* Active Stay Preview Card */}
      {activeStay && (
        <Link
          to={`/stays/${activeStay.slug}`}
          className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-80 z-30 flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 shadow-md transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
            <StayImage src={activeStay.images[0].url} alt={activeStay.name} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">{activeStay.name}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              {activeStay.town}, {activeStay.county}
            </p>
            <div className="mt-1 flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground tabular-nums">
                {formatKES(activeStay.pricePerNight)} / night
              </span>
              <span className="flex items-center gap-1 font-medium text-foreground tabular-nums">
                <Star className="h-3 w-3 fill-foreground" />
                {activeStay.rating.toFixed(2)}
              </span>
            </div>
          </div>
        </Link>
      )}
    </div>
  );
}
