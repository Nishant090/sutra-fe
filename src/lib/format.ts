// Change this one line if you want a different currency.
const CURRENCY = "Rs.";

export function formatPrice(price: number): string {
  return `${CURRENCY} ${price.toLocaleString()}`;
}
