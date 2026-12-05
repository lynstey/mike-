import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { addDays, differenceInCalendarDays, format } from "date-fns";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { calculateBookingPrice, formatKES } from "@/src/lib/currency";
import { useMakaoStore } from "@/src/lib/store";
import { BookingRecord } from "@/src/types/stay";
import { StayImage } from "@/src/components/StayImage";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/tabs";
import { Textarea } from "@/src/components/ui/textarea";

function isValidKenyanPhone(phone: string) {
  const cleaned = phone.replace(/\s+/g, "");
  return /^(\+254|0)(7|1)\d{8}$/.test(cleaned);
}

export function CheckoutPage() {
  const { stays, checkoutDraft, user, addBooking, setCheckoutDraft } = useMakaoStore();

  const stay = useMemo(() => {
    if (checkoutDraft) {
      return stays.find((s) => s.id === checkoutDraft.stayId) ?? stays[0];
    }
    return stays[0];
  }, [stays, checkoutDraft]);

  const activeRoom = useMemo(() => {
    if (!stay) return undefined;
    if (checkoutDraft?.roomTypeId) {
      return stay.roomTypes.find((r) => r.id === checkoutDraft.roomTypeId) ?? stay.roomTypes[0];
    }
    return stay.roomTypes[0];
  }, [stay, checkoutDraft]);

  const checkIn = checkoutDraft?.checkIn ?? format(addDays(new Date(), 5), "yyyy-MM-dd");
  const checkOut = checkoutDraft?.checkOut ?? format(addDays(new Date(), 8), "yyyy-MM-dd");
  const guests = checkoutDraft?.guests ?? 2;

  const nights = Math.max(
    1,
    differenceInCalendarDays(new Date(checkOut), new Date(checkIn)) || 3
  );

  const nightlyRate = Math.max(2500, stay.pricePerNight + (activeRoom?.priceDelta ?? 0));
  const breakdown = calculateBookingPrice(nightlyRate, nights, stay.cleaningFee);

  const [guestName, setGuestName] = useState(user?.name ?? "");
  const [guestEmail, setGuestEmail] = useState(user?.email ?? "");
  const [guestPhone, setGuestPhone] = useState(user?.phone ?? "+254 712 345 678");
  const [specialRequests, setSpecialRequests] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"mpesa" | "card" | "property">("mpesa");
  const [mpesaNumber, setMpesaNumber] = useState(user?.phone ?? "+254 712 345 678");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [stkStage, setStkStage] = useState<"idle" | "sending" | "awaiting_pin">("idle");
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  const finalizeBooking = (method: "mpesa" | "card" | "property") => {
    const reference = `MK-${format(new Date(), "yyMM")}-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: BookingRecord = {
      id: `bk-${Date.now()}`,
      reference,
      stayId: stay.id,
      staySlug: stay.slug,
      stayName: stay.name,
      stayLocation: `${stay.town}, ${stay.county}`,
      stayImage: stay.images[0].url,
      roomTypeName: activeRoom?.name ?? stay.type,
      checkIn,
      checkOut,
      nights,
      guests,
      nightlyRate: breakdown.nightlyRate,
      cleaningFee: breakdown.cleaningFee,
      serviceFee: breakdown.serviceFee,
      totalAmount: breakdown.total,
      paymentMethod: method,
      mpesaPhone: method === "mpesa" ? mpesaNumber : undefined,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      specialRequests: specialRequests.trim() || undefined,
      status: method === "property" ? "Pay at property" : "Confirmed",
      createdAt: new Date().toISOString(),
    };

    addBooking(record);
    setCheckoutDraft(null);
    setConfirmedBooking(record);
    toast.success(`Booking ${reference} confirmed!`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!guestName.trim() || !guestEmail.includes("@") || !isValidKenyanPhone(guestPhone)) {
      toast.error("Please fill in your name, valid email, and +254 / 07XX phone number.");
      return;
    }

    if (paymentMethod === "mpesa") {
      if (!isValidKenyanPhone(mpesaNumber)) {
        toast.error("Enter a valid Safaricom/Airtel Kenya number (e.g. +254 712 345 678).");
        return;
      }

      setStkStage("sending");
      window.setTimeout(() => {
        setStkStage("awaiting_pin");
        toast.info(`M-Pesa STK prompt sent to ${mpesaNumber}`);
        window.setTimeout(() => {
          setStkStage("idle");
          finalizeBooking("mpesa");
        }, 1600);
      }, 900);
      return;
    }

    if (paymentMethod === "card") {
      if (cardNumber.replace(/\s+/g, "").length < 12 || !cardExpiry.trim() || cardCvc.length < 3) {
        toast.error("Please complete your card number, expiry, and CVC.");
        return;
      }
      finalizeBooking("card");
      return;
    }

    finalizeBooking("property");
  };

  if (confirmedBooking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <CheckCircle2 className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Safari njema — your stay is booked
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Confirmation sent to {confirmedBooking.guestEmail}. Present your booking reference at check-in.
          </p>

          <div className="mt-6 rounded-xl border border-border bg-secondary/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">Booking reference</span>
              <span className="text-base font-bold tracking-wide text-foreground tabular-nums">
                {confirmedBooking.reference}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4 border-b border-border pb-6">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg">
              <StayImage src={confirmedBooking.stayImage} alt={confirmedBooking.stayName} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {confirmedBooking.stayName}
              </h2>
              <p className="text-sm text-muted-foreground">{confirmedBooking.stayLocation}</p>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                {confirmedBooking.checkIn} to {confirmedBooking.checkOut} · {confirmedBooking.nights}{" "}
                nights · {confirmedBooking.guests} guests
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-sm tabular-nums">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Room option</span>
              <span className="font-medium text-foreground">{confirmedBooking.roomTypeName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment status</span>
              <span className="font-medium text-foreground">
                {confirmedBooking.status} (
                {confirmedBooking.paymentMethod === "mpesa"
                  ? `M-Pesa ${confirmedBooking.mpesaPhone}`
                  : confirmedBooking.paymentMethod === "card"
                  ? "Card"
                  : "Pay at property"}
                )
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
              <span>Total (KES)</span>
              <span>{formatKES(confirmedBooking.totalAmount)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="flex-1">
              <Link to="/account">View in My trips</Link>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link to="/stays">Browse more Kenyan stays</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to={`/stays/${stay.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to {stay.name}</span>
      </Link>

      <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Confirm and pay
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_400px] lg:items-start">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Guest Details */}
          <section className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Guest details</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="guest-name">Full name (as on ID or Passport)</Label>
                <Input
                  id="guest-name"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Achieng Odhiambo"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="guest-email">Email address</Label>
                <Input
                  id="guest-email"
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="name@example.co.ke"
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="guest-phone">Kenyan / WhatsApp phone (+254)</Label>
                <Input
                  id="guest-phone"
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+254 712 345 678"
                  className="mt-1.5 tabular-nums"
                />
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="guest-requests">Arrival notes or SGR pickup (optional)</Label>
                <Textarea
                  id="guest-requests"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Let your host know your arrival time or dietary preferences..."
                  className="mt-1.5"
                />
              </div>
            </div>
          </section>

          {/* Payment Options */}
          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold text-foreground">Payment method</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose M-Pesa STK Push, Visa/Mastercard, or pay on arrival.
            </p>

            <Tabs
              value={paymentMethod}
              onValueChange={(val) => setPaymentMethod(val as "mpesa" | "card" | "property")}
              className="mt-4"
            >
              <TabsList className="grid w-full grid-cols-3 h-auto">
                <TabsTrigger value="mpesa" className="gap-1.5 py-2">
                  <Smartphone className="h-4 w-4" />
                  <span>M-Pesa</span>
                </TabsTrigger>
                <TabsTrigger value="card" className="gap-1.5 py-2">
                  <CreditCard className="h-4 w-4" />
                  <span>Card</span>
                </TabsTrigger>
                <TabsTrigger value="property" className="gap-1.5 py-2">
                  <Banknote className="h-4 w-4" />
                  <span>At property</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="mpesa" className="mt-5 space-y-4">
                <div className="rounded-lg border border-border bg-secondary/40 p-4">
                  <p className="text-sm font-medium text-foreground">
                    Lipa na M-Pesa (STK Push)
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    Enter your Safaricom M-Pesa number. When you tap confirm, an STK prompt for{" "}
                    <strong className="text-foreground tabular-nums">
                      {formatKES(breakdown.total)}
                    </strong>{" "}
                    will appear on your phone.
                  </p>
                </div>

                <div>
                  <Label htmlFor="mpesa-phone">M-Pesa mobile number</Label>
                  <Input
                    id="mpesa-phone"
                    type="tel"
                    value={mpesaNumber}
                    onChange={(e) => setMpesaNumber(e.target.value)}
                    placeholder="+254 712 345 678"
                    className="mt-1.5 tabular-nums"
                  />
                </div>

                {stkStage !== "idle" && (
                  <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-accent/50 p-4 text-sm text-foreground">
                    <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
                    <span>
                      {stkStage === "sending"
                        ? "Sending M-Pesa STK Push request..."
                        : `Waiting for M-Pesa PIN confirmation on ${mpesaNumber}...`}
                    </span>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="card" className="mt-5 space-y-4">
                <div>
                  <Label htmlFor="card-number">Card number</Label>
                  <Input
                    id="card-number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 •••• •••• 1290"
                    className="mt-1.5 tabular-nums"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="card-expiry">Expiry (MM/YY)</Label>
                    <Input
                      id="card-expiry"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="09/28"
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                  <div>
                    <Label htmlFor="card-cvc">CVC</Label>
                    <Input
                      id="card-cvc"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      placeholder="412"
                      className="mt-1.5 tabular-nums"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="property" className="mt-5">
                <div className="rounded-lg border border-border bg-secondary/40 p-4 text-sm text-muted-foreground leading-relaxed">
                  Reserve your room today with zero upfront charge. Pay{" "}
                  <strong className="text-foreground tabular-nums">
                    {formatKES(breakdown.total)}
                  </strong>{" "}
                  directly to {stay.host.name} via M-Pesa Till or cash on arrival.
                </div>
              </TabsContent>
            </Tabs>
          </section>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={stkStage !== "idle"}
          >
            <Lock className="h-4 w-4" />
            <span>
              {paymentMethod === "mpesa"
                ? `Pay ${formatKES(breakdown.total)} via M-Pesa`
                : paymentMethod === "card"
                ? `Pay ${formatKES(breakdown.total)} by Card`
                : `Confirm reservation (${formatKES(breakdown.total)} at property)`}
            </span>
          </Button>
        </form>

        {/* Price Summary Sidebar */}
        <aside className="lg:sticky lg:top-24 rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-3.5 border-b border-border pb-5">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg">
              <StayImage src={stay.images[0].url} alt={stay.name} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                {stay.town}, {stay.county}
              </p>
              <h2 className="truncate text-base font-semibold text-foreground">{stay.name}</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {activeRoom?.name ?? stay.type}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2 border-b border-border pb-4 text-sm tabular-nums">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Dates</span>
              <span className="font-medium text-foreground">
                {checkIn} → {checkOut}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Guests</span>
              <span className="font-medium text-foreground">
                {guests} {guests === 1 ? "guest" : "guests"}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2.5 text-sm tabular-nums">
            <div className="flex justify-between text-muted-foreground">
              <span>
                {formatKES(breakdown.nightlyRate)} × {breakdown.nights} nights
              </span>
              <span className="text-foreground">{formatKES(breakdown.accommodationSubtotal)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Cleaning fee</span>
              <span className="text-foreground">{formatKES(breakdown.cleaningFee)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Makao service fee</span>
              <span className="text-foreground">{formatKES(breakdown.serviceFee)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
              <span>Total (KES)</span>
              <span>{formatKES(breakdown.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
