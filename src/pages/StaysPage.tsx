import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Map, LayoutGrid, SlidersHorizontal, RotateCcw } from "lucide-react";
import { AMENITY_LABELS, CATEGORY_OPTIONS } from "@/src/data/stays";
import { formatKES } from "@/src/lib/currency";
import { useMakaoStore } from "@/src/lib/store";
import { AmenityKey, PropertyType, StayCategory } from "@/src/types/stay";
import { SearchBar } from "@/src/components/SearchBar";
import { StayCard } from "@/src/components/StayCard";
import { KenyaMapPanel } from "@/src/components/KenyaMapPanel";
import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Label } from "@/src/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/src/components/ui/sheet";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Slider } from "@/src/components/ui/slider";
import { cn } from "@/src/lib/utils";

const PROPERTY_TYPES: PropertyType[] = [
  "Cottage",
  "Villa",
  "Lodge",
  "Farmhouse",
  "Swahili House",
  "BnB",
  "Tented Camp",
  "Guesthouse",
  "Apartment",
  "Homestay",
  "Cabin",
];

const AMENITY_KEYS = Object.keys(AMENITY_LABELS) as AmenityKey[];

type SortOption = "recommended" | "price_asc" | "price_desc" | "rating_desc" | "distance_asc";

export function StaysPage() {
  const { stays } = useMakaoStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = (searchParams.get("category") as StayCategory | null) ?? "All";
  const initialGuests = Number(searchParams.get("guests") ?? "1") || 1;
  const initialFromStr = searchParams.get("from");
  const initialToStr = searchParams.get("to");

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<StayCategory | "All">(initialCategory);
  const [guests, setGuests] = useState(initialGuests);
  const [priceRange, setPriceRange] = useState<[number, number]>([2500, 35000]);
  const [selectedTypes, setSelectedTypes] = useState<PropertyType[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<AmenityKey[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [instantBookOnly, setInstantBookOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("recommended");
  const [showMap, setShowMap] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    const cat = searchParams.get("category") as StayCategory | null;
    setCategory(cat ?? "All");
    setGuests(Number(searchParams.get("guests") ?? "1") || 1);
  }, [searchParams]);

  const triggerBriefSkeleton = () => {
    setIsFiltering(true);
    window.setTimeout(() => setIsFiltering(false), 160);
  };

  const resetFilters = () => {
    setQuery("");
    setCategory("All");
    setGuests(1);
    setPriceRange([2500, 35000]);
    setSelectedTypes([]);
    setSelectedAmenities([]);
    setMinRating(0);
    setInstantBookOnly(false);
    setSortBy("recommended");
    setSearchParams({});
  };

  const togglePropertyType = (type: PropertyType) => {
    triggerBriefSkeleton();
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleAmenity = (amenity: AmenityKey) => {
    triggerBriefSkeleton();
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const filteredStays = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = stays.filter((stay) => {
      if (q) {
        const matchesQuery =
          stay.name.toLowerCase().includes(q) ||
          stay.town.toLowerCase().includes(q) ||
          stay.county.toLowerCase().includes(q) ||
          stay.type.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      if (category !== "All" && !stay.categories.includes(category)) return false;
      if (stay.maxGuests < guests) return false;
      if (stay.pricePerNight < priceRange[0] || stay.pricePerNight > priceRange[1]) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(stay.type)) return false;
      if (selectedAmenities.some((a) => !stay.amenities.includes(a))) return false;
      if (stay.rating < minRating) return false;
      if (instantBookOnly && !stay.instantBook) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "price_asc":
          return a.pricePerNight - b.pricePerNight;
        case "price_desc":
          return b.pricePerNight - a.pricePerNight;
        case "rating_desc":
          return b.rating - a.rating;
        case "distance_asc":
          return a.distanceFromCenterKm - b.distanceFromCenterKm;
        default:
          return b.reviewCount - a.reviewCount;
      }
    });
  }, [
    stays,
    query,
    category,
    guests,
    priceRange,
    selectedTypes,
    selectedAmenities,
    minRating,
    instantBookOnly,
    sortBy,
  ]);

  const activeFilterCount =
    (priceRange[0] > 2500 || priceRange[1] < 35000 ? 1 : 0) +
    selectedTypes.length +
    selectedAmenities.length +
    (minRating > 0 ? 1 : 0) +
    (instantBookOnly ? 1 : 0);

  const filterSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">Filters</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-primary hover:underline cursor-pointer"
          >
            Reset all
          </button>
        )}
      </div>

      {/* Price Range */}
      <div className="space-y-3 border-t border-border pt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Nightly price (KES)</span>
        </div>
        <Slider
          min={2500}
          max={35000}
          step={500}
          value={priceRange}
          onValueChange={(val) => setPriceRange([val[0], val[1]])}
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
          <span>{formatKES(priceRange[0])}</span>
          <span>{formatKES(priceRange[1])}</span>
        </div>
      </div>

      {/* Instant Book & Rating */}
      <div className="space-y-3 border-t border-border pt-4">
        <span className="block text-sm font-medium text-foreground">Booking &amp; Rating</span>
        <div className="flex items-center gap-2.5">
          <Checkbox
            id="filter-instant-book"
            checked={instantBookOnly}
            onCheckedChange={(checked) => setInstantBookOnly(checked === true)}
          />
          <Label htmlFor="filter-instant-book" className="font-normal cursor-pointer">
            Instant book only
          </Label>
        </div>

        <div className="pt-1">
          <Label htmlFor="filter-rating" className="text-xs text-muted-foreground">
            Minimum guest rating
          </Label>
          <Select value={String(minRating)} onValueChange={(v) => setMinRating(Number(v))}>
            <SelectTrigger id="filter-rating" className="mt-1.5">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Any rating</SelectItem>
              <SelectItem value="4.5">4.5 stars and up</SelectItem>
              <SelectItem value="4.8">4.8 stars and up</SelectItem>
              <SelectItem value="4.9">4.9 stars and up</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Property Types */}
      <div className="space-y-2.5 border-t border-border pt-4">
        <span className="block text-sm font-medium text-foreground">Property type</span>
        <div className="grid grid-cols-1 gap-2">
          {PROPERTY_TYPES.map((type) => (
            <div key={type} className="flex items-center gap-2.5">
              <Checkbox
                id={`type-${type}`}
                checked={selectedTypes.includes(type)}
                onCheckedChange={() => togglePropertyType(type)}
              />
              <Label htmlFor={`type-${type}`} className="font-normal cursor-pointer">
                {type}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div className="space-y-2.5 border-t border-border pt-4">
        <span className="block text-sm font-medium text-foreground">Kenyan stay essentials</span>
        <div className="grid grid-cols-1 gap-2">
          {AMENITY_KEYS.map((key) => (
            <div key={key} className="flex items-center gap-2.5">
              <Checkbox
                id={`amenity-${key}`}
                checked={selectedAmenities.includes(key)}
                onCheckedChange={() => toggleAmenity(key)}
              />
              <Label htmlFor={`amenity-${key}`} className="font-normal cursor-pointer">
                {AMENITY_LABELS[key]}
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Search Bar */}
      <div className="mb-5">
        <SearchBar
          compact
          initialDestination={query}
          initialFrom={initialFromStr ? new Date(initialFromStr) : undefined}
          initialTo={initialToStr ? new Date(initialToStr) : undefined}
          initialGuests={guests}
          onSearch={({ destination, guests: nextGuests }) => {
            triggerBriefSkeleton();
            setQuery(destination);
            setGuests(nextGuests);
          }}
        />
      </div>

      {/* Category Chips */}
      <div className="no-scrollbar mb-6 flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            triggerBriefSkeleton();
            setCategory("All");
          }}
          className={cn(
            "whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer",
            category === "All"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-muted-foreground hover:text-foreground"
          )}
        >
          All
        </button>
        {CATEGORY_OPTIONS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              triggerBriefSkeleton();
              setCategory(cat);
            }}
            className={cn(
              "whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer",
              category === cat
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">
            {query ? `Stays in ${query}` : "Stays across Kenya"}
          </h1>
          <p className="text-sm text-muted-foreground tabular-nums">
            {filteredStays.length} {filteredStays.length === 1 ? "property" : "properties"} available
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mobile Filter Drawer */}
          <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="lg:hidden">
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="overflow-y-auto">
              <SheetHeader className="mb-4">
                <SheetTitle>Filter stays</SheetTitle>
              </SheetHeader>
              {filterSidebarContent}
            </SheetContent>
          </Sheet>

          {/* Sort Select */}
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger aria-label="Sort stays" className="w-[185px] h-9">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">Recommended</SelectItem>
              <SelectItem value="price_asc">Price: low to high</SelectItem>
              <SelectItem value="price_desc">Price: high to low</SelectItem>
              <SelectItem value="rating_desc">Highest rated</SelectItem>
              <SelectItem value="distance_asc">Nearest to centre</SelectItem>
            </SelectContent>
          </Select>

          {/* Map Toggle */}
          <Button
            type="button"
            variant={showMap ? "default" : "outline"}
            size="sm"
            onClick={() => setShowMap((m) => !m)}
          >
            {showMap ? <LayoutGrid className="h-4 w-4" /> : <Map className="h-4 w-4" />}
            <span>{showMap ? "Grid only" : "Show map"}</span>
          </Button>
        </div>
      </div>

      {/* Main Content: Sidebar + Results (+ Optional Map) */}
      <div className="flex items-start gap-8">
        <aside className="hidden w-64 shrink-0 rounded-xl border border-border bg-card p-5 lg:block">
          {filterSidebarContent}
        </aside>

        <div className="min-w-0 flex-1">
          {showMap && (
            <div className="mb-6">
              <KenyaMapPanel stays={filteredStays.length > 0 ? filteredStays : stays} heightClass="h-[380px]" />
            </div>
          )}

          {isFiltering ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredStays.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-16 text-center">
              <p className="text-lg font-semibold text-foreground">No Kenyan stays match those filters</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Try widening your KES budget range or clearing a few amenity checkboxes.
              </p>
              <Button type="button" variant="outline" className="mt-5" onClick={resetFilters}>
                <RotateCcw className="h-4 w-4" />
                <span>Reset all filters</span>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredStays.map((stay) => (
                <StayCard key={stay.id} stay={stay} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
