import { describe, expect, it, vi } from 'vitest'

vi.mock('@/shared/api', () => ({ supabase: {} }))

import { parseUrlState } from '@/shared/lib/url-state'

import { CLIENTS_FILTER_URL_PARAMS, DEFAULT_CLIENTS_FILTER, hasActiveClientsFilter } from './filter'

const parse = (query: string) =>
  parseUrlState(CLIENTS_FILTER_URL_PARAMS, new URLSearchParams(query))

describe('clients filter', () => {
  it('reads statuses from the URL and defaults to active', () => {
    expect(parse('').statuses).toEqual(['active'])
    expect(parse('status=').statuses).toEqual(['active'])
    expect(parse('status=archived,active').statuses).toEqual(['archived', 'active'])
  })

  it('reports active filters', () => {
    expect(hasActiveClientsFilter(DEFAULT_CLIENTS_FILTER)).toBe(false)
    expect(hasActiveClientsFilter(parse('q=a'))).toBe(true)
    expect(hasActiveClientsFilter(parse('tags=vip'))).toBe(true)
    expect(hasActiveClientsFilter(parse('source=upwork'))).toBe(true)
    expect(hasActiveClientsFilter(parse('status=archived'))).toBe(true)
    expect(hasActiveClientsFilter(parse('status=active,archived'))).toBe(true)
  })
})
