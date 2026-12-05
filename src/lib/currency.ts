const kesFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

export function formatKES(amount: number): string {
  return kesFormatter.format(Math.round(amount));
}

export function calculateBookingPrice(nightlyRate: number, nights: number, cleaningFee: number) {
  const safeNights = Math.max(1, nights);
  const accommodationSubtotal = nightlyRate * safeNights;
  const serviceFee = Math.round(accommodationSubtotal * 0.09);
  const total = accommodationSubtotal + cleaningFee + serviceFee;

  return {
    nights: safeNights,
    nightlyRate,
    accommodationSubtotal,
    cleaningFee,
    serviceFee,
    total,
  };
}
