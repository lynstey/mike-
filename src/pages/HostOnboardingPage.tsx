import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight, Home } from "lucide-react";
import { toast } from "sonner";
import {
  AMENITY_LABELS,
  CATEGORY_OPTIONS,
  IMG_DIANI,
  IMG_KAREN,
  IMG_LAMU,
  IMG_MARA,
  IMG_NAIVASHA,
  IMG_NANYUKI,
} from "@/src/data/stays";
import { formatKES } from "@/src/lib/currency";
import { useMakaoStore } from "@/src/lib/store";
import { AmenityKey, PropertyType, Stay, StayCategory } from "@/src/types/stay";
import { StayImage } from "@/src/components/StayImage";
import { Button } from "@/src/components/ui/button";
import { Calendar } from "@/src/components/ui/calendar";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Slider } from "@/src/components/ui/slider";
import { Textarea } from "@/src/components/ui/textarea";
import { cn } from "@/src/lib/utils";

const STEPS = [
  "Property details",
  "Photos",
  "Amenities",
  "Pricing",
  "Availability",
];

const KENYAN_COUNTIES = [
  "Nairobi",
  "Kwale",
  "Mombasa",
  "Kilifi",
  "Lamu",
  "Nakuru",
  "Laikipia",
  "Narok",
  "Kajiado",
  "Kisumu",
  "Nyeri",
  "Uasin Gishu",
];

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

const PHOTO_PRESETS = [
  { url: IMG_KAREN, label: "Karen Stone & Garden Cottage" },
  { url: IMG_DIANI, label: "Diani Coastal Makuti Terrace" },
  { url: IMG_NANYUKI, label: "Highland Farmhouse & Peaks" },
  { url: IMG_LAMU, label: "Swahili Coral-Stone Courtyard" },
  { url: IMG_NAIVASHA, label: "Lakeside Acacia Timber Deck" },
  { url: IMG_MARA, label: "Savannah Tented Veranda" },
];

const AMENITY_KEYS = Object.keys(AMENITY_LABELS) as AmenityKey[];

export function HostOnboardingPage() {
  const navigate = useNavigate();
  const { addHostStay, user } = useMakaoStore();

  const [step, setStep] = useState(0);

  // Step 1: Details
  const [name, setName] = useState("");
  const [town, setTown] = useState("Nanyuki");
  const [county, setCounty] = useState("Laikipia");
  const [propertyType, setPropertyType] = useState<PropertyType>("Cottage");
  const [category, setCategory] = useState<StayCategory>("Mountain & Highlands");
  const [maxGuests, setMaxGuests] = useState(4);
  const [bedrooms, setBedrooms] = useState(2);
  const [description, setDescription] = useState("");
  const [hostName, setHostName] = useState(user?.name ?? "Kamau Njoroge");

  // Step 2: Photos
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([
    IMG_NANYUKI,
    IMG_KAREN,
    IMG_NAIVASHA,
  ]);

  // Step 3: Amenities
  const [amenities, setAmenities] = useState<AmenityKey[]>([
    "wifi",
    "breakfast",
    "parking",
    "backup_power",
    "hot_shower",
    "security",
  ]);
  const [checkInTime, setCheckInTime] = useState("2:00 PM – 8:00 PM");
  const [checkOutTime, setCheckOutTime] = useState("10:30 AM");

  // Step 4: Pricing
  const [pricePerNight, setPricePerNight] = useState(9500);
  const [cleaningFee, setCleaningFee] = useState(1000);
  const [instantBook, setInstantBook] = useState(true);
  const [freeCancellation, setFreeCancellation] = useState(true);

  // Step 5: Availability
  const [blockedDates, setBlockedDates] = useState<Date[] | undefined>([]);

  const togglePhoto = (url: string) => {
    setSelectedPhotos((prev) =>
      prev.includes(url) ? prev.filter((p) => p !== url) : [...prev, url]
    );
  };

  const toggleAmenity = (key: AmenityKey) => {
    setAmenities((prev) =>
      prev.includes(key) ? prev.filter((a) => a !== key) : [...prev, key]
    );
  };

  const canAdvance = () => {
    if (step === 0) return name.trim().length >= 3 && town.trim().length >= 2;
    if (step === 1) return selectedPhotos.length >= 1;
    return true;
  };

  const handlePublish = () => {
    const slugBase = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const slug = `${slugBase || "kenyan-stay"}-${Date.now().toString().slice(-4)}`;

    const newStay: Stay = {
      id: `stay-host-${Date.now()}`,
      slug,
      name: name.trim(),
      town: town.trim(),
      county,
      type: propertyType,
      categories: [category],
      pricePerNight,
      cleaningFee,
      rating: 5.0,
      reviewCount: 1,
      maxGuests,
      bedrooms,
      bathrooms: Math.max(1, bedrooms),
      amenities,
      instantBook,
      freeCancellation,
      distanceFromCenterKm: 4.0,
      coordinates: { lat: -0.5, lng: 36.8 },
      host: {
        name: hostName.trim() || "Kenyan Host",
        since: "2026",
        verified: true,
        responseRate: "100%",
        bio: `Karibu to ${name.trim()} in ${town.trim()}. Hosted with warmth and local insight.`,
        languages: ["English", "Swahili"],
      },
      images: selectedPhotos.map((url, idx) => ({
        url,
        alt: `${name.trim()} view ${idx + 1}`,
        caption: `${town.trim()} property view ${idx + 1}`,
      })),
      summary:
        description.trim().slice(0, 130) ||
        `Welcoming ${propertyType.toLowerCase()} in ${town.trim()}, ${county} County.`,
      description:
        description.trim() ||
        `Thoughtfully prepared ${propertyType.toLowerCase()} in ${town.trim()}, ${county} County with solar/generator backup, warm hospitality, and easy local access.`,
      houseRules: [
        "Quiet hours after 10:00 PM",
        "No smoking indoors",
      ],
      checkInTime,
      checkOutTime,
      roomTypes: [
        {
          id: "entire-stay",
          name: `Entire ${propertyType}`,
          beds: `${bedrooms} ${bedrooms === 1 ? "bedroom" : "bedrooms"}`,
          maxGuests,
          priceDelta: 0,
        },
      ],
      nearbyAttractions: [
        { name: `${town.trim()} Town Centre`, distance: "10 min drive" },
      ],
      reviews: [
        {
          id: `r-new-${Date.now()}`,
          author: "Makao Verification Team",
          origin: "Nairobi",
          date: "December 2026",
          rating: 5,
          comment: "Property verified for clean amenities, dependable backup power, and accurate location.",
        },
      ],
    };

    addHostStay(newStay);
    toast.success(`${newStay.name} is now live on Makao!`);
    navigate(`/stays/${newStay.slug}`);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <p className="text-sm font-medium text-primary">Host onboarding</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          List your Kenyan stay on Makao
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Accept bookings in KES with instant M-Pesa payouts and verified guest profiles.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STEPS.map((label, idx) => {
          const isDone = idx < step;
          const isCurrent = idx === step;
          return (
            <button
              key={label}
              type="button"
              onClick={() => idx <= step && setStep(idx)}
              className={cn(
                "inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : isDone
                  ? "border-border bg-secondary text-foreground"
                  : "border-border bg-card text-muted-foreground"
              )}
            >
              <span className="tabular-nums">
                {isDone ? <Check className="h-3.5 w-3.5" /> : `${idx + 1}.`}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 space-y-6">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">01. Property details</h2>
            <div>
              <Label htmlFor="host-prop-name">Property name</Label>
              <Input
                id="host-prop-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tigoni Tea Ridge Cottage"
                className="mt-1.5"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="host-town">Town or neighbourhood</Label>
                <Input
                  id="host-town"
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  placeholder="e.g. Karen, Diani, Nanyuki"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="host-county">County</Label>
                <Select value={county} onValueChange={setCounty}>
                  <SelectTrigger id="host-county" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {KENYAN_COUNTIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c} County
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="host-type">Property type</Label>
                <Select value={propertyType} onValueChange={(v) => setPropertyType(v as PropertyType)}>
                  <SelectTrigger id="host-type" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="host-category">Primary category</Label>
                <Select value={category} onValueChange={(v) => setCategory(v as StayCategory)}>
                  <SelectTrigger id="host-category" className="mt-1.5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="host-guests">Max guests</Label>
                <Input
                  id="host-guests"
                  type="number"
                  min={1}
                  max={16}
                  value={maxGuests}
                  onChange={(e) => setMaxGuests(Number(e.target.value) || 1)}
                  className="mt-1.5 tabular-nums"
                />
              </div>
              <div>
                <Label htmlFor="host-bedrooms">Bedrooms</Label>
                <Input
                  id="host-bedrooms"
                  type="number"
                  min={1}
                  max={10}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value) || 1)}
                  className="mt-1.5 tabular-nums"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Label htmlFor="host-name">Host display name</Label>
                <Input
                  id="host-name"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="host-desc">Description</Label>
              <Textarea
                id="host-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share what makes your place special — garden views, Swahili breakfast, proximity to trails or beaches..."
                className="mt-1.5"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">02. Select property photos</h2>
            <p className="text-sm text-muted-foreground">
              Choose at least one showcase photo for your listing gallery ({selectedPhotos.length} selected).
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PHOTO_PRESETS.map((preset) => {
                const active = selectedPhotos.includes(preset.url);
                return (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => togglePhoto(preset.url)}
                    className={cn(
                      "group relative overflow-hidden rounded-xl border text-left transition-all cursor-pointer",
                      active ? "border-primary ring-2 ring-primary/30" : "border-border"
                    )}
                  >
                    <div className="aspect-[4/3] w-full">
                      <StayImage src={preset.url} alt={preset.label} />
                    </div>
                    <div className="flex items-center justify-between px-3 py-2.5 bg-card">
                      <span className="text-xs font-medium text-foreground">{preset.label}</span>
                      {active && <Check className="h-4 w-4 text-primary" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-foreground">03. Amenities &amp; check-in</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {AMENITY_KEYS.map((key) => (
                <div
                  key={key}
                  className="flex items-center gap-3 rounded-lg border border-border px-3.5 py-2.5"
                >
                  <Checkbox
                    id={`host-am-${key}`}
                    checked={amenities.includes(key)}
                    onCheckedChange={() => toggleAmenity(key)}
                  />
                  <Label htmlFor={`host-am-${key}`} className="font-normal cursor-pointer">
                    {AMENITY_LABELS[key]}
                  </Label>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
              <div>
                <Label htmlFor="host-checkin">Check-in window</Label>
                <Input
                  id="host-checkin"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="host-checkout">Check-out time</Label>
                <Input
                  id="host-checkout"
                  value={checkOutTime}
                  onChange={(e) => setCheckOutTime(e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-foreground">04. Nightly pricing in KES</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Nightly rate</Label>
                <span className="text-lg font-bold text-primary tabular-nums">
                  {formatKES(pricePerNight)} / night
                </span>
              </div>
              <Slider
                min={2500}
                max={35000}
                step={500}
                value={[pricePerNight]}
                onValueChange={(v) => setPricePerNight(v[0])}
              />
              <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                <span>KES 2,500</span>
                <span>KES 35,000</span>
              </div>
            </div>

            <div>
              <Label htmlFor="host-cleaning">Cleaning fee (KES)</Label>
              <Input
                id="host-cleaning"
                type="number"
                min={0}
                step={100}
                value={cleaningFee}
                onChange={(e) => setCleaningFee(Number(e.target.value) || 0)}
                className="mt-1.5 tabular-nums"
              />
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id="host-instant"
                  checked={instantBook}
                  onCheckedChange={(c) => setInstantBook(c === true)}
                />
                <Label htmlFor="host-instant" className="font-normal cursor-pointer">
                  Allow Instant Book with M-Pesa confirmation
                </Label>
              </div>
              <div className="flex items-center gap-2.5">
                <Checkbox
                  id="host-cancel"
                  checked={freeCancellation}
                  onCheckedChange={(c) => setFreeCancellation(c === true)}
                />
                <Label htmlFor="host-cancel" className="font-normal cursor-pointer">
                  Offer free cancellation up to 48 hours before check-in
                </Label>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">05. Availability calendar</h2>
            <p className="text-sm text-muted-foreground">
              Select any dates you want blocked off. All other upcoming dates remain open for Kenyan and international guests.
            </p>
            <div className="flex justify-center rounded-xl border border-border bg-background p-4">
              <Calendar
                mode="multiple"
                selected={blockedDates}
                onSelect={setBlockedDates}
                disabled={{ before: new Date() }}
              />
            </div>
            <p className="text-xs text-muted-foreground tabular-nums">
              {blockedDates?.length ?? 0} date(s) marked unavailable.
            </p>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex items-center justify-between border-t border-border pt-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>

          {step < STEPS.length - 1 ? (
            <Button
              type="button"
              disabled={!canAdvance()}
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              <span>Continue</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" onClick={handlePublish}>
              <Home className="h-4 w-4" />
              <span>Publish stay</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
