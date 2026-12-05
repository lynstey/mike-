import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { CalendarDays, MapPin, Minus, Plus, Search, Users } from "lucide-react";
import { POPULAR_DESTINATIONS } from "@/src/data/stays";
import { Button } from "@/src/components/ui/button";
import { Calendar } from "@/src/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/src/components/ui/popover";
import { cn } from "@/src/lib/utils";

interface SearchBarProps {
  initialDestination?: string;
  initialFrom?: Date;
  initialTo?: Date;
  initialGuests?: number;
  compact?: boolean;
  onSearch?: (params: {
    destination: string;
    from?: Date;
    to?: Date;
    guests: number;
  }) => void;
}

export function SearchBar({
  initialDestination = "",
  initialFrom,
  initialTo,
  initialGuests = 2,
  compact = false,
  onSearch,
}: SearchBarProps) {
  const navigate = useNavigate();
  const [destination, setDestination] = useState(initialDestination);
  const [destOpen, setDestOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRange | undefined>(
    initialFrom ? { from: initialFrom, to: initialTo } : undefined
  );
  const [guests, setGuests] = useState(initialGuests);
  const [dateOpen, setDateOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = destination.trim().toLowerCase();
    if (!q) return POPULAR_DESTINATIONS.slice(0, 6);
    return POPULAR_DESTINATIONS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.county.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [destination]);

  const dateLabel = useMemo(() => {
    if (dateRange?.from && dateRange?.to) {
      return `${format(dateRange.from, "MMM d")} – ${format(dateRange.to, "MMM d")}`;
    }
    if (dateRange?.from) {
      return `${format(dateRange.from, "MMM d")} – Check-out`;
    }
    return "Add dates";
  }, [dateRange]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({
        destination: destination.trim(),
        from: dateRange?.from,
        to: dateRange?.to,
        guests,
      });
      return;
    }

    const params = new URLSearchParams();
    if (destination.trim()) params.set("q", destination.trim());
    if (dateRange?.from) params.set("from", format(dateRange.from, "yyyy-MM-dd"));
    if (dateRange?.to) params.set("to", format(dateRange.to, "yyyy-MM-dd"));
    params.set("guests", String(guests));
    navigate(`/stays?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "w-full rounded-xl border border-border bg-card shadow-sm",
        compact ? "p-2" : "p-2.5 sm:p-3"
      )}
    >
      <div className="grid grid-cols-1 gap-2 md:grid-cols-[1.4fr_1.15fr_0.85fr_auto] md:items-center">
        {/* Destination Autocomplete */}
        <Popover open={destOpen} onOpenChange={setDestOpen}>
          <PopoverTrigger asChild>
            <div className="relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 transition-colors hover:bg-secondary/60 focus-within:bg-secondary/60">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="search-destination"
                  className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Destination
                </label>
                <input
                  id="search-destination"
                  type="text"
                  value={destination}
                  onFocus={() => setDestOpen(true)}
                  onChange={(e) => {
                    setDestination(e.target.value);
                    setDestOpen(true);
                  }}
                  placeholder="Diani, Karen, Nanyuki, Maasai Mara..."
                  className="w-full bg-transparent text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-[300px] sm:w-[340px] p-2">
            <p className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
              {destination.trim() ? "Matching Kenyan destinations" : "Popular destinations"}
            </p>
            <div className="mt-1 space-y-0.5">
              {suggestions.length === 0 ? (
                <p className="px-2.5 py-3 text-sm text-muted-foreground">
                  Search any Kenyan town or county
                </p>
              ) : (
                suggestions.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      setDestination(item.name);
                      setDestOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-secondary cursor-pointer"
                  >
                    <div>
                      <span className="font-medium text-foreground">{item.name}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{item.county}</span>
                    </div>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {item.stayCount} stays
                    </span>
                  </button>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>

        {/* Check-in / Check-out Date Range */}
        <Popover open={dateOpen} onOpenChange={setDateOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-lg border-t border-border px-3 py-2.5 text-left transition-colors hover:bg-secondary/60 md:border-l md:border-t-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <CalendarDays className="h-4 w-4 text-primary shrink-0" />
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Dates
                </span>
                <span className="block truncate text-sm font-medium text-foreground tabular-nums">
                  {dateLabel}
                </span>
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent align="center" className="w-auto p-3">
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={setDateRange}
              numberOfMonths={2}
              disabled={{ before: new Date() }}
            />
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
              <button
                type="button"
                onClick={() => setDateRange(undefined)}
                className="text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear dates
              </button>
              <Button type="button" size="sm" onClick={() => setDateOpen(false)}>
                Apply dates
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {/* Guests Selector */}
        <Popover open={guestOpen} onOpenChange={setGuestOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-lg border-t border-border px-3 py-2.5 text-left transition-colors hover:bg-secondary/60 md:border-l md:border-t-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Users className="h-4 w-4 text-primary shrink-0" />
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Guests
                </span>
                <span className="block truncate text-sm font-medium text-foreground tabular-nums">
                  {guests} {guests === 1 ? "guest" : "guests"}
                </span>
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-64 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Guests</p>
                <p className="text-xs text-muted-foreground">Adults & children</p>
              </div>
              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  disabled={guests <= 1}
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label="Decrease guests"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="w-6 text-center text-sm font-semibold tabular-nums">{guests}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  disabled={guests >= 10}
                  onClick={() => setGuests((g) => Math.min(10, g + 1))}
                  aria-label="Increase guests"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Search Submit */}
        <Button type="submit" size={compact ? "default" : "lg"} className="w-full md:w-auto">
          <Search className="h-4 w-4" />
          <span>Search</span>
        </Button>
      </div>
    </form>
  );
}
