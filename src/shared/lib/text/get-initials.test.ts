import { describe, expect, it } from 'vitest'

import { getInitials } from './get-initials'

describe('getInitials', () => {
  it('takes the first letters of up to two words', () => {
    expect(getInitials('Ann Lee Smith')).toBe('AL')
    expect(getInitials('ann@example.com')).toBe('AE')
    expect(getInitials('')).toBe('?')
  })

  it('skips words without letters or digits', () => {
    expect(getInitials('Harbor & Pine')).toBe('HP')
    expect(getInitials('Олена Коваленко')).toBe('ОК')
  })
})
