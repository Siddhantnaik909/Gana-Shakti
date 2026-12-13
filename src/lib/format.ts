export const CURRENCY = "INR";

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});

export function formatPrice(value: number): string {
  return inr.format(Math.round(value));
}

export function formatPlainNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

export const FREE_FREIGHT_THRESHOLD = 150000;
export const FREIGHT_FLAT = 2500;
export const GST_RATE = 0.18;

export type CartTotals = {
  subtotal: number;
  freight: number;
  tax: number;
  total: number;
  itemCount: number;
  remainingForFreeFreight: number;
};

export function computeTotals(
  lines: { price: number; quantity: number }[],
  options: { gstin?: string | null } = {},
): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const freight = subtotal === 0 || subtotal >= FREE_FREIGHT_THRESHOLD ? 0 : FREIGHT_FLAT;
  // Registered businesses can claim input credit, so we display the tax component honestly.
  const tax = Math.round(subtotal * GST_RATE);
  return {
    subtotal,
    freight,
    tax,
    total: subtotal + freight + tax,
    itemCount,
    remainingForFreeFreight: Math.max(0, FREE_FREIGHT_THRESHOLD - subtotal),
  };
}

export function formatDate(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function ratingLabel(rating: number): string {
  return rating.toFixed(1);
}
