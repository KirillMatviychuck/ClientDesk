import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { ClientListParams } from '../model'

/** Records the PostgREST builder calls made by fetchClients. */
const calls: [string, ...unknown[]][] = []

vi.mock('@/shared/api', () => {
  const builder: Record<string, unknown> = {}
  for (const method of ['select', 'or', 'in', 'contains', 'is', 'not', 'order']) {
    builder[method] = (...args: unknown[]) => {
      calls.push([method, ...args])
      return builder
    }
  }
  builder.range = (...args: unknown[]) => {
    calls.push(['range', ...args])
    return Promise.resolve({
      data: [
        {
          id: '1',
          name: 'Acme',
          type: 'company',
          email: null,
          source: 'upwork',
          tags: [],
          archived_at: null,
          created_at: '2026-11-01T00:00:00Z',
          currency: 'USD',
          primary_contact_name: null,
          open_deals_cents: null,
          unpaid_cents: 500,
        },
      ],
      error: null,
      count: 41,
    })
  }
  return { supabase: { from: () => builder } }
})

const { buildClientSearchFilter, fetchClients } = await import('./client-api')

const params: ClientListParams = {
  page: 2,
  pageSize: 20,
  sort: { field: 'unpaidCents', direction: 'desc' },
  search: '',
  filters: { sources: [], tags: [], statuses: ['active'] },
}

describe('buildClientSearchFilter', () => {
  it('returns null for a blank search', () => {
    expect(buildClientSearchFilter('  ')).toBeNull()
  })

  it('searches name, email and contact names with a quoted pattern', () => {
    expect(buildClientSearchFilter(' Acme, Inc. (UA) ')).toBe(
      'name.ilike."%Acme, Inc. (UA)%",email.ilike."%Acme, Inc. (UA)%",contact_names.ilike."%Acme, Inc. (UA)%"',
    )
  })

  it('escapes quotes inside the quoted value', () => {
    expect(buildClientSearchFilter('a"b')).toContain('name.ilike."%a\\"b%"')
  })

  // Inside the quotes a backslash is doubled, so PostgREST passes `\%` to LIKE.
  it.each([
    ['50%', '50\\\\%'],
    ['a_b', 'a\\\\_b'],
    ['back\\slash', 'back\\\\\\\\slash'],
    ['star*co', 'star_co'],
  ])('escapes %s', (search, pattern) => {
    expect(buildClientSearchFilter(search)).toContain(`name.ilike."%${pattern}%"`)
  })
})

describe('fetchClients', () => {
  beforeEach(() => {
    calls.length = 0
  })

  it('requests one page with count, sort and the default archive filter', async () => {
    const result = await fetchClients(params)

    expect(calls).toContainEqual(['select', expect.any(String), { count: 'exact' }])
    expect(calls).toContainEqual(['is', 'archived_at', null])
    expect(calls).toContainEqual(['order', 'unpaid_cents', { ascending: false, nullsFirst: false }])
    expect(calls).toContainEqual(['range', 40, 59])
    expect(result.total).toBe(41)
    expect(result.rows[0]).toMatchObject({ name: 'Acme', openDealsCents: 0, unpaidCents: 500 })
  })

  it('applies search, source, tag and status filters', async () => {
    await fetchClients({
      ...params,
      search: 'jane',
      filters: { sources: ['upwork', 'direct'], tags: ['vip'], statuses: ['archived'] },
    })

    expect(calls.some(([method]) => method === 'or')).toBe(true)
    expect(calls).toContainEqual(['in', 'source', ['upwork', 'direct']])
    expect(calls).toContainEqual(['contains', 'tags', ['vip']])
    expect(calls).toContainEqual(['not', 'archived_at', 'is', null])
  })

  it.each([[['active', 'archived']], [[]]] as const)(
    'applies no status filter for %j',
    async (statuses) => {
      await fetchClients({ ...params, filters: { ...params.filters, statuses: [...statuses] } })
      expect(calls.some(([method]) => method === 'is' || method === 'not')).toBe(false)
    },
  )
})
