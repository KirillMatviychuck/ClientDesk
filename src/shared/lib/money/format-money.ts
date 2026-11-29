/**
 * Formats integer minor units (cents) for display, e.g. 123456 + "USD" → "$1,234.56".
 * Money is stored and computed in cents; convert only here, at the edge.
 */
export function formatMoney(cents: number, currency: string, locale = 'en-US'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100)
}
