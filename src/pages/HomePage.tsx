import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Compass,
  Headset,
  Mountain,
  ShieldCheck,
  Smartphone,
  Sprout,
  Sparkles,
  Trees,
  Umbrella,
  Wallet,
  Waves,
} from "lucide-react";
import { CATEGORY_OPTIONS, IMG_DIANI, POPULAR_DESTINATIONS } from "@/src/data/stays";
import { formatKES } from "@/src/lib/currency";
import { useMakaoStore } from "@/src/lib/store";
import { StayCategory } from "@/src/types/stay";
import { SearchBar } from "@/src/components/SearchBar";
import { StayCard } from "@/src/components/StayCard";
import { StayImage } from "@/src/components/StayImage";
import { Button } from "@/src/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/src/components/ui/carousel";
import { cn } from "@/src/lib/utils";

const CATEGORY_ICONS: Record<StayCategory, React.ComponentType<{ className?: string }>> = {
  Beachfront: Umbrella,
  "Safari & Wildlife": Compass,
  "Mountain & Highlands": Mountain,
  Lakeside: Waves,
  "City Stays": Building2,
  "Farm Stays": Sprout,
  Budget: Wallet,
  Luxury: Sparkles,
};

const WHY_BOOK_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verified Kenyan hosts",
    description:
      "Every cottage, villa, and homestay is vetted for safety, accurate photos, and dependable power and water.",
  },
  {
    icon: Smartphone,
    title: "Instant M-Pesa checkout",
    description:
      "Pay effortlessly in KES via M-Pesa STK Push, Visa, Mastercard, or pay at the property on select stays.",
  },
  {
    icon: Headset,
    title: "24/7 local guest desk",
    description:
      "Speak directly with our Nairobi-based travel team whenever your flight shifts or you need SGR pickup tips.",
  },
  {
    icon: CalendarCheck2,
    title: "Free cancellation options",
    description:
      "Plans change pole pole. Filter for flexible bookings with free cancellation up to 48 hours before arrival.",
  },
];

export function HomePage() {
  const { stays } = useMakaoStore();
  const [selectedCategory, setSelectedCategory] = useState<StayCategory | "All">("All");

  const featuredStays = useMemo(() => {
    if (selectedCategory === "All") return stays.slice(0, 8);
    return stays.filter((stay) => stay.categories.includes(selectedCategory));
  }, [stays, selectedCategory]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="relative min-h-[500px] lg:min-h-[540px] w-full flex items-center">
          <img
            src={IMG_DIANI}
            alt="Makuti-roofed Diani beachfront veranda overlooking the Indian Ocean in Kenya"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/30"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-white/90">
                Karibu Kenya <span aria-hidden="true">·</span> 47 counties, verified local hosts
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-5xl leading-[1.1]">
                Warm bed &amp; breakfasts from the coast to the highlands
              </h1>
              <p className="mt-3 text-base text-white/85 sm:text-lg max-w-xl leading-relaxed">
                Discover coastal villas in Diani, stone cottages in Karen, and safari camps across the Mara — booked smoothly in KES with M-Pesa.
              </p>
            </div>

            <div className="mt-7 max-w-4xl">
              <SearchBar />
            </div>
          </div>
        </div>
      </section>

      {/* Category Chips Strip */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label="Stay categories"
            className="no-scrollbar flex items-center gap-2 overflow-x-auto py-3.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "All"}
              onClick={() => setSelectedCategory("All")}
              className={cn(
                "inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selectedCategory === "All"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Trees className="h-4 w-4" />
              <span>All stays</span>
            </button>

            {CATEGORY_OPTIONS.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{category}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Stays Carousel */}
      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <Carousel opts={{ align: "start", loop: false }}>
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {selectedCategory === "All" ? "Featured Kenyan stays" : `${selectedCategory} stays`}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Handpicked homestays, cottages, and boutique lodges with verified solar or generator backup.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <CarouselPrevious />
              <CarouselNext />
              <Button asChild variant="outline" size="sm" className="ml-1">
                <Link
                  to={
                    selectedCategory === "All"
                      ? "/stays"
                      : `/stays?category=${encodeURIComponent(selectedCategory)}`
                  }
                >
                  <span>View all</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <CarouselContent>
            {featuredStays.map((stay, idx) => (
              <CarouselItem
                key={stay.id}
                className="basis-[84%] sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
              >
                <StayCard stay={stay} priority={idx < 4} />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </section>

      {/* Popular Destinations Grid (12 Kenyan destinations) */}
      <section className="border-t border-border bg-secondary/35">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Popular destinations across Kenya
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                From Indian Ocean coral reefs to Rift Valley lakes and highland farms.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {POPULAR_DESTINATIONS.map((dest) => (
              <Link
                key={dest.name}
                to={`/stays?q=${encodeURIComponent(dest.name)}`}
                className="group flex items-center gap-3.5 rounded-xl border border-border bg-card p-3 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                  <StayImage src={dest.image} alt={`${dest.name}, ${dest.county}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {dest.name}
                  </h3>
                  <p className="truncate text-xs text-muted-foreground">{dest.regionLabel}</p>
                  <p className="mt-1 text-xs font-medium text-foreground tabular-nums">
                    From {formatKES(dest.startingPrice)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Book With Us */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built for Kenyan hospitality
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Practical local essentials so you travel pole pole without surprises.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/host">Become a Makao host</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_BOOK_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col rounded-xl border border-border bg-card p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">{pillar.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
