import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, Heart, LogOut, MapPin, User } from "lucide-react";
import { formatKES } from "@/src/lib/currency";
import { useMakaoStore } from "@/src/lib/store";
import { StayCard } from "@/src/components/StayCard";
import { StayImage } from "@/src/components/StayImage";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/tabs";

export function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") ?? "trips";
  const { stays, savedIds, bookings, user, updateProfile, signOut } = useMakaoStore();

  const [name, setName] = useState(user?.name ?? "Wanjiku Mwangi");
  const [email, setEmail] = useState(user?.email ?? "wanjiku.m@example.ke");
  const [phone, setPhone] = useState(user?.phone ?? "+254 712 345 678");
  const [homeCounty, setHomeCounty] = useState(user?.homeCounty ?? "Nairobi");

  const savedStays = stays.filter((s) => savedIds.includes(s.id));

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, email, phone, homeCounty });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {user ? `Karibu, ${user.name}` : "Your Makao account"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage upcoming Kenyan stays, saved wishlists, and M-Pesa contact details.
          </p>
        </div>

        {user ? (
          <Button type="button" variant="outline" size="sm" onClick={signOut}>
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </Button>
        ) : (
          <Button asChild size="sm">
            <Link to="/login">Sign in or create account</Link>
          </Button>
        )}
      </div>

      <Tabs
        value={initialTab}
        onValueChange={(val) => setSearchParams({ tab: val })}
        className="mt-6"
      >
        <TabsList>
          <TabsTrigger value="trips" className="gap-1.5">
            <CalendarDays className="h-4 w-4" />
            <span>My trips ({bookings.length})</span>
          </TabsTrigger>
          <TabsTrigger value="saved" className="gap-1.5">
            <Heart className="h-4 w-4" />
            <span>Saved stays ({savedStays.length})</span>
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-1.5">
            <User className="h-4 w-4" />
            <span>Profile</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="trips" className="mt-6">
          {bookings.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center">
              <p className="text-base font-semibold text-foreground">No trips booked yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore coastal villas, Nairobi cottages, and Mara camps across Kenya.
              </p>
              <Button asChild className="mt-5">
                <Link to="/stays">Explore stays</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col sm:flex-row gap-4 rounded-xl border border-border bg-card p-4"
                >
                  <div className="h-32 sm:h-auto sm:w-36 shrink-0 overflow-hidden rounded-lg">
                    <StayImage src={booking.stayImage} alt={booking.stayName} />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-primary tabular-nums">
                          {booking.reference} · {booking.status}
                        </span>
                      </div>
                      <Link
                        to={`/stays/${booking.staySlug}`}
                        className="mt-1 block text-base font-semibold text-foreground hover:underline"
                      >
                        {booking.stayName}
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        {booking.stayLocation}
                      </p>
                      <p className="mt-1.5 text-xs text-muted-foreground tabular-nums">
                        {booking.checkIn} → {booking.checkOut} · {booking.nights} nights ·{" "}
                        {booking.guests} guests
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-2.5 text-sm">
                      <span className="font-semibold text-foreground tabular-nums">
                        {formatKES(booking.totalAmount)}
                      </span>
                      <Link
                        to={`/stays/${booking.staySlug}`}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        View stay
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="saved" className="mt-6">
          {savedStays.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center">
              <p className="text-base font-semibold text-foreground">No saved stays yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Tap the heart icon on any Kenyan stay to save it for later.
              </p>
              <Button asChild className="mt-5">
                <Link to="/stays">Browse stays</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedStays.map((stay) => (
                <StayCard key={stay.id} stay={stay} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="profile" className="mt-6">
          {!user ? (
            <div className="max-w-lg rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold text-foreground">Sign in to edit your profile</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Save your +254 M-Pesa number and home county for one-tap bookings.
              </p>
              <Button asChild className="mt-4">
                <Link to="/login">Sign in</Link>
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSaveProfile}
              className="max-w-lg rounded-xl border border-border bg-card p-6 space-y-4"
            >
              <h2 className="text-lg font-semibold text-foreground">Personal details</h2>
              <div>
                <Label htmlFor="acc-name">Full name</Label>
                <Input
                  id="acc-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="acc-email">Email</Label>
                <Input
                  id="acc-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="acc-phone">Phone number (+254)</Label>
                <Input
                  id="acc-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 tabular-nums"
                />
              </div>
              <div>
                <Label htmlFor="acc-county">Home county</Label>
                <Input
                  id="acc-county"
                  value={homeCounty}
                  onChange={(e) => setHomeCounty(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <Button type="submit">Save changes</Button>
            </form>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
