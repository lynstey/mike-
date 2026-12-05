import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addDays, differenceInCalendarDays, format } from "date-fns";
import { DateRange } from "react-day-picker";
import {
  ArrowLeft,
  CalendarDays,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Heart,
  Images,
  MapPin,
  Plane,
  ShieldCheck,
  ShowerHead,
  Star,
  Utensils,
  Waves,
  Wifi,
  Zap,
} from "lucide-react";
import { AMENITY_LABELS } from "@/src/data/stays";
import { calculateBookingPrice, formatKES } from "@/src/lib/currency";
import { useMakaoStore } from "@/src/lib/store";
import { AmenityKey } from "@/src/types/stay";
import { KenyaMapPanel } from "@/src/components/KenyaMapPanel";
import { StayCard } from "@/src/components/StayCard";
import { StayImage } from "@/src/components/StayImage";
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar";
import { Button } from "@/src/components/ui/button";
import { Calendar } from "@/src/components/ui/calendar";
import { Dialog, DialogContent, DialogTitle } from "@/src/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { cn } from "@/src/lib/utils";

const AMENITY_ICONS: Record<AmenityKey, React.ComponentType<{ className?: string }>> = {
  wifi: Wifi,
  breakfast: Coffee,
  parking: Car,
  pool: Waves,
  backup_power: Zap,
  hot_shower: ShowerHead,
  security: ShieldCheck,
  kitchen: Utensils,
  airport_pickup: Plane,
};

export function StayDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { stays, isSaved, toggleSaved, setCheckoutDraft } = useMakaoStore();

  const stay = useMemo(() => stays.find((s) => s.slug === slug), [stays, slug]);

  const [selectedRoomId, setSelectedRoomId] = useState<string>(
    stay?.roomTypes[0]?.id ?? ""
  );
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), 5),
    to: addDays(new Date(), 8),
  });
  const [guests, setGuests] = useState(2);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  if (!stay) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-foreground">Stay not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          That listing may have moved or is no longer available.
        </p>
        <Button asChild className="mt-6">
          <Link to="/stays">Browse all Kenyan stays</Link>
        </Button>
      </div>
    );
  }

  const activeRoom =
    stay.roomTypes.find((r) => r.id === selectedRoomId) ?? stay.roomTypes[0];
  const nightlyRate = Math.max(2500, stay.pricePerNight + (activeRoom?.priceDelta ?? 0));

  const nights =
    dateRange?.from && dateRange?.to
      ? Math.max(1, differenceInCalendarDays(dateRange.to, dateRange.from))
      : 3;

  const breakdown = calculateBookingPrice(nightlyRate, nights, stay.cleaningFee);
  const saved = isSaved(stay.id);

  const similarStays = stays
    .filter((s) => s.id !== stay.id)
    .slice(0, 3);

  const handleReserve = () => {
    const checkInDate = dateRange?.from ?? addDays(new Date(), 5);
    const checkOutDate = dateRange?.to ?? addDays(checkInDate, nights);

    setCheckoutDraft({
      stayId: stay.id,
      roomTypeId: activeRoom?.id ?? "",
      checkIn: format(checkInDate, "yyyy-MM-dd"),
      checkOut: format(checkOutDate, "yyyy-MM-dd"),
      guests: Math.min(guests, activeRoom?.maxGuests ?? stay.maxGuests),
    });
    navigate("/checkout");
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb / Back */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link
          to="/stays"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to stays</span>
        </Link>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => toggleSaved(stay.id, stay.name)}
        >
          <Heart className={cn("h-4 w-4", saved && "fill-primary text-primary")} />
          <span>{saved ? "Saved" : "Save"}</span>
        </Button>
      </div>

      {/* Header Title & Unboxed Metadata */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {stay.name}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
            <Star className="h-4 w-4 fill-foreground" />
            {stay.rating.toFixed(2)} ({stay.reviewCount} reviews)
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4 text-primary" />
            {stay.town}, {stay.county} County
          </span>
          <span aria-hidden="true">·</span>
          <span>{stay.type}</span>
          {stay.freeCancellation && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-foreground font-medium">Free cancellation</span>
            </>
          )}
        </div>
      </div>

      {/* Photo Gallery Grid */}
      <div className="relative grid grid-cols-1 gap-2.5 overflow-hidden rounded-xl md:grid-cols-4 md:grid-rows-2 md:h-[420px]">
        <button
          type="button"
          onClick={() => openLightbox(0)}
          className="relative aspect-[4/3] md:aspect-auto md:col-span-2 md:row-span-2 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <StayImage src={stay.images[0].url} alt={stay.images[0].alt} priority />
        </button>

        {stay.images.slice(1, 5).map((img, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => openLightbox(idx + 1)}
            className="hidden md:block relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <StayImage src={img.url} alt={img.alt} />
          </button>
        ))}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openLightbox(0)}
          className="absolute bottom-3 right-3 bg-card/95 shadow-sm"
        >
          <Images className="h-4 w-4" />
          <span>Show all {stay.images.length} photos</span>
        </Button>
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl p-4 sm:p-6">
          <DialogTitle className="text-base font-semibold">
            {stay.name} — Photo {lightboxIndex + 1} of {stay.images.length}
          </DialogTitle>
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-muted">
            <StayImage
              src={stay.images[lightboxIndex]?.url ?? stay.images[0].url}
              alt={stay.images[lightboxIndex]?.alt ?? stay.name}
            />
            <button
              type="button"
              aria-label="Previous gallery image"
              onClick={() =>
                setLightboxIndex((i) => (i === 0 ? stay.images.length - 1 : i - 1))
              }
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm hover:bg-card cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next gallery image"
              onClick={() =>
                setLightboxIndex((i) => (i === stay.images.length - 1 ? 0 : i + 1))
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-card/90 text-foreground shadow-sm hover:bg-card cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground">
            {stay.images[lightboxIndex]?.caption}
          </p>
        </DialogContent>
      </Dialog>

      {/* Main 2-Column Content + Sticky Booking Card */}
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-8">
          {/* Host Summary */}
          <section className="flex items-start justify-between gap-4 border-b border-border pb-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Hosted by {stay.host.name}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground tabular-nums">
                Up to {stay.maxGuests} guests <span aria-hidden="true">·</span> {stay.bedrooms}{" "}
                {stay.bedrooms === 1 ? "bedroom" : "bedrooms"} <span aria-hidden="true">·</span>{" "}
                {stay.bathrooms} {stay.bathrooms === 1 ? "bath" : "baths"}
              </p>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-2xl">
                {stay.host.bio}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Host since {stay.host.since} <span aria-hidden="true">·</span> {stay.host.responseRate} response rate{" "}
                <span aria-hidden="true">·</span> Speaks {stay.host.languages.join(", ")}
              </p>
            </div>
            <Avatar className="h-12 w-12 shrink-0">
              <AvatarFallback>
                {stay.host.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
          </section>

          {/* Description */}
          <section className="border-b border-border pb-6">
            <h2 className="text-lg font-semibold text-foreground">About this stay</h2>
            <p className="mt-2.5 text-[15px] text-muted-foreground leading-relaxed">
              {stay.description}
            </p>
          </section>

          {/* Room Types */}
          <section className="border-b border-border pb-6">
            <h2 className="text-lg font-semibold text-foreground">Choose your room option</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {stay.roomTypes.map((room) => {
                const roomRate = Math.max(2500, stay.pricePerNight + room.priceDelta);
                const selected = activeRoom?.id === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setSelectedRoomId(room.id)}
                    className={cn(
                      "flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-primary bg-accent/40"
                        : "border-border bg-card hover:bg-secondary/40"
                    )}
                  >
                    <span className="text-sm font-semibold text-foreground">{room.name}</span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      {room.beds} · Max {room.maxGuests} guests
                    </span>
                    <span className="mt-2.5 text-sm font-semibold text-foreground tabular-nums">
                      {formatKES(roomRate)} / night
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Amenities with Icons */}
          <section className="border-b border-border pb-6">
            <h2 className="text-lg font-semibold text-foreground">What this place offers</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {stay.amenities.map((amenityKey) => {
                const Icon = AMENITY_ICONS[amenityKey];
                return (
                  <div key={amenityKey} className="flex items-center gap-3 text-sm text-foreground">
                    <Icon className="h-4 w-4 text-primary shrink-0" />
                    <span>{AMENITY_LABELS[amenityKey]}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* House Rules & Check-in/out */}
          <section className="border-b border-border pb-6">
            <h2 className="text-lg font-semibold text-foreground">House rules &amp; timings</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 text-sm text-foreground">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>Check-in: {stay.checkInTime}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-foreground">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>Check-out: {stay.checkOutTime}</span>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {stay.houseRules.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Location Map & Nearby Attractions */}
          <section className="border-b border-border pb-6">
            <h2 className="text-lg font-semibold text-foreground">
              Location &amp; nearby in {stay.town}
            </h2>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              {stay.town}, {stay.county} County · {stay.distanceFromCenterKm} km from town centre
            </p>
            <KenyaMapPanel stays={[stay]} selectedId={stay.id} heightClass="h-[300px]" />
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {stay.nearbyAttractions.map((spot) => (
                <div
                  key={spot.name}
                  className="rounded-xl border border-border bg-card px-4 py-3"
                >
                  <p className="text-sm font-medium text-foreground">{spot.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{spot.distance}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section>
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 fill-foreground text-foreground" />
              <h2 className="text-lg font-semibold text-foreground tabular-nums">
                {stay.rating.toFixed(2)} · {stay.reviewCount} guest reviews
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {stay.reviews.map((review) => (
                <div key={review.id} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{review.author}</p>
                      <p className="text-xs text-muted-foreground">
                        {review.origin} · {review.date}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-foreground" />
                      {review.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Booking Card */}
        <aside className="lg:sticky lg:top-24 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xl font-bold text-foreground tabular-nums">
              {formatKES(nightlyRate)}{" "}
              <span className="text-sm font-normal text-muted-foreground">/ night</span>
            </p>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {stay.rating.toFixed(2)} ({stay.reviewCount})
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {/* Dates Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2.5 text-left text-sm transition-colors hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                >
                  <div>
                    <span className="block text-[11px] font-semibold uppercase text-muted-foreground">
                      Check-in — Check-out
                    </span>
                    <span className="font-medium text-foreground tabular-nums">
                      {dateRange?.from && dateRange?.to
                        ? `${format(dateRange.from, "MMM d")} – ${format(dateRange.to, "MMM d, yyyy")}`
                        : "Select dates"}
                    </span>
                  </div>
                  <CalendarDays className="h-4 w-4 text-primary" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-auto p-3">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  disabled={{ before: new Date() }}
                />
              </PopoverContent>
            </Popover>

            {/* Guests Select */}
            <div>
              <label
                htmlFor="booking-guests"
                className="mb-1 block text-[11px] font-semibold uppercase text-muted-foreground"
              >
                Guests
              </label>
              <Select
                value={String(Math.min(guests, activeRoom?.maxGuests ?? stay.maxGuests))}
                onValueChange={(v) => setGuests(Number(v))}
              >
                <SelectTrigger id="booking-guests">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: activeRoom?.maxGuests ?? stay.maxGuests }).map((_, idx) => {
                    const count = idx + 1;
                    return (
                      <SelectItem key={count} value={String(count)}>
                        {count} {count === 1 ? "guest" : "guests"}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button type="button" size="lg" className="mt-5 w-full" onClick={handleReserve}>
            {stay.instantBook ? "Reserve with M-Pesa or Card" : "Request reservation"}
          </Button>

          <p className="mt-2.5 text-center text-xs text-muted-foreground">
            You won&apos;t be charged until checkout confirmation.
          </p>

          {/* Price Breakdown in KES */}
          <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm tabular-nums">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>
                {formatKES(breakdown.nightlyRate)} × {breakdown.nights}{" "}
                {breakdown.nights === 1 ? "night" : "nights"}
              </span>
              <span className="text-foreground">{formatKES(breakdown.accommodationSubtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Cleaning fee</span>
              <span className="text-foreground">{formatKES(breakdown.cleaningFee)}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Makao service fee</span>
              <span className="text-foreground">{formatKES(breakdown.serviceFee)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold text-foreground">
              <span>Total (KES)</span>
              <span>{formatKES(breakdown.total)}</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Stays */}
      <section className="mt-14 border-t border-border pt-10">
        <h2 className="text-xl font-bold text-foreground">Similar stays in Kenya</h2>
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {similarStays.map((item) => (
            <StayCard key={item.id} stay={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
