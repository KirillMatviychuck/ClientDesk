import { describe, expect, it } from 'vitest'

import { formatDate } from './format-date'

describe('formatDate', () => {
  it('formats a Date as a medium date', () => {
    expect(formatDate(new Date(2026, 10, 29, 12))).toBe('Nov 29, 2026')
  })

  it('accepts an ISO timestamp', () => {
    expect(formatDate('2026-11-29T12:00:00')).toBe('Nov 29, 2026')
  })
})
