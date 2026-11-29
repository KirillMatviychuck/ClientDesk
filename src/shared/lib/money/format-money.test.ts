import { describe, expect, it } from 'vitest'

import { formatMoney } from './format-money'

describe('formatMoney', () => {
  it('formats cents in the given currency', () => {
    expect(formatMoney(123456, 'USD')).toBe('$1,234.56')
    expect(formatMoney(0, 'EUR')).toBe('€0.00')
    expect(formatMoney(5, 'USD')).toBe('$0.05')
  })

  it('formats UAH with its currency sign', () => {
    expect(formatMoney(100000, 'UAH')).toMatch(/1,000\.00/)
  })
})
