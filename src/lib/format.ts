// Change this one line if you want a different currency.
const CURRENCY = "Rs.";

export function formatPrice(price: number): string {
  return `${CURRENCY} ${price.toLocaleString()}`;
}

// "11 Dec 2026, 3:45 pm"
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
