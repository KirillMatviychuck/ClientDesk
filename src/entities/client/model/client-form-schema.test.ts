import { describe, expect, it } from 'vitest'

import { CLIENT_FORM_DEFAULTS, clientFormSchema } from './client-form-schema'

const valid = { ...CLIENT_FORM_DEFAULTS, name: 'Acme' }

function errorPaths(values: unknown): string[] {
  const result = clientFormSchema.safeParse(values)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))
}

describe('clientFormSchema', () => {
  it('accepts a name with all optional fields empty', () => {
    expect(errorPaths(valid)).toEqual([])
  })

  it('requires a non-blank name', () => {
    expect(errorPaths({ ...valid, name: '   ' })).toEqual(['name'])
  })

  it('validates email, phone and website by format', () => {
    expect(errorPaths({ ...valid, email: 'nope', phone: 'call me', website: 'acme.com' })).toEqual([
      'email',
      'phone',
      'website',
    ])
  })

  it('accepts well-formed contact fields', () => {
    expect(
      errorPaths({
        ...valid,
        email: 'hi@acme.com',
        phone: '+380 (44) 123-45-67',
        website: 'https://acme.com',
      }),
    ).toEqual([])
  })

  it('rejects non-http URLs', () => {
    expect(errorPaths({ ...valid, website: 'javascript:alert(1)' })).toEqual(['website'])
  })
})
