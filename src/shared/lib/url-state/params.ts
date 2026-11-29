import { z } from 'zod'

/**
 * A comma-separated list in one search param, e.g. `status=active,archived`.
 * Items that fail `item` are dropped one by one; duplicates are removed.
 * A list left empty fails validation, so the param falls back to its default.
 */
export function csvList<T>(item: z.ZodType<T>): z.ZodType<T[]> {
  return z
    .string()
    .transform((raw) => {
      const values = raw
        .split(',')
        .map((value) => value.trim())
        .filter(Boolean)
        .flatMap((value) => {
          const result = item.safeParse(value)
          return result.success ? [result.data] : []
        })
      return [...new Set(values)]
    })
    .refine((values) => values.length > 0, 'Expected at least one valid item')
}
