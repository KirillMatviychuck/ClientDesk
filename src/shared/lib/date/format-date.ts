/** Short date for tables and lists, e.g. "Nov 29, 2026", in the viewer's timezone. */
export function formatDate(value: string | Date, locale = 'en-US'): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date)
}
