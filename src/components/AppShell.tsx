import { Link, useLocation } from "react-router-dom";
import { Compass, Heart, Home, Search, User } from "lucide-react";
import { useMakaoStore } from "@/src/lib/store";
import { Button } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { user, savedIds } = useMakaoStore();

  const navLinks = [
    { label: "Explore", to: "/" },
    { label: "Stays", to: "/stays" },
    { label: "List a Stay", to: "/host" },
    { label: "Trips", to: "/account" },
  ];

  const isNavActive = (to: string) => {
    if (to === "/") return pathname === "/";
    return pathname.startsWith(to);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Sticky Desktop / Mobile Top Bar — strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 md:h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single clean wordmark */}
          <Link
            to="/"
            className="text-xl font-bold tracking-tight text-primary whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            Makao
          </Link>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:text-foreground hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
                  isNavActive(item.to) ? "text-foreground underline underline-offset-4" : "text-muted-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <Button asChild variant="outline" size="sm">
                <Link to="/account" className="whitespace-nowrap shrink-0">
                  <User className="h-4 w-4 text-primary" />
                  <span>{user.name.split(" ")[0]}</span>
                </Link>
              </Button>
            ) : (
              <Button asChild size="sm">
                <Link to="/login" className="whitespace-nowrap shrink-0">
                  Sign in
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20 md:pb-0">{children}</main>

      {/* Quiet Footer */}
      <footer className="border-t border-border bg-secondary/40">
        <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="text-lg font-bold tracking-tight text-primary">Makao</span>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Karibu nyumbani. Verified bed-and-breakfasts, coastal villas, and highland stays across all 47 counties in Kenya.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground">Destinations</h4>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/stays?q=Diani" className="hover:text-foreground">Diani Beach, Kwale</Link>
                </li>
                <li>
                  <Link to="/stays?q=Nairobi" className="hover:text-foreground">Karen & Kilimani, Nairobi</Link>
                </li>
                <li>
                  <Link to="/stays?q=Nanyuki" className="hover:text-foreground">Nanyuki, Laikipia</Link>
                </li>
                <li>
                  <Link to="/stays?q=Maasai%20Mara" className="hover:text-foreground">Maasai Mara, Narok</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground">Hosting & Guests</h4>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/host" className="hover:text-foreground">List your property</Link>
                </li>
                <li>
                  <Link to="/account" className="hover:text-foreground">My trips & saved stays</Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-foreground">Guest sign in</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground">Support & Payments</h4>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                24/7 Nairobi guest desk · +254 700 123 456
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Instant M-Pesa, Visa, Mastercard & pay at property.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} Makao Stays Kenya. All rights reserved.</p>
            <p>All prices displayed in Kenyan Shillings (KES).</p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (56px height, strictly <= 15% combined sticky height) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid h-14 grid-cols-4 border-t border-border bg-background/95 backdrop-blur-xs md:hidden"
      >
        <Link
          to="/"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
            pathname === "/" ? "text-primary" : "text-muted-foreground"
          )}
        >
          <Compass className="h-4 w-4" />
          <span>Explore</span>
        </Link>
        <Link
          to="/stays"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
            pathname.startsWith("/stays") ? "text-primary" : "text-muted-foreground"
          )}
        >
          <Search className="h-4 w-4" />
          <span>Stays</span>
        </Link>
        <Link
          to="/account?tab=saved"
          className={cn(
            "relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
            pathname === "/account" ? "text-primary" : "text-muted-foreground"
          )}
        >
          <Heart className="h-4 w-4" />
          <span>Saved ({savedIds.length})</span>
        </Link>
        <Link
          to={user ? "/account" : "/host"}
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
            pathname === "/host" || pathname === "/login" ? "text-primary" : "text-muted-foreground"
          )}
        >
          {user ? <User className="h-4 w-4" /> : <Home className="h-4 w-4" />}
          <span>{user ? "Account" : "Host"}</span>
        </Link>
      </nav>
    </div>
  );
}
