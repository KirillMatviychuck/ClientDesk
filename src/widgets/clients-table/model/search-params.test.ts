import { describe, expect, it, vi } from 'vitest'

// The entity's public API pulls in the Supabase client, which needs env vars.
vi.mock('@/shared/api', () => ({ supabase: {} }))

import { parseUrlState, writeUrlState } from '@/shared/lib/url-state'

import {
  CLIENT_LIST_URL_PARAMS,
  hasActiveFilters,
  toClientListParams,
  type ClientListUrlState,
} from './search-params'

const parse = (query: string) => parseUrlState(CLIENT_LIST_URL_PARAMS, new URLSearchParams(query))

const DEFAULTS: ClientListUrlState = {
  search: '',
  sources: [],
  tags: [],
  archived: 'active',
  sort: { field: 'createdAt', direction: 'desc' },
  page: 0,
  pageSize: 20,
}

describe('client list URL state', () => {
  it('uses defaults for an empty URL and writes nothing back', () => {
    expect(parse('')).toEqual(DEFAULTS)
    expect(writeUrlState(CLIENT_LIST_URL_PARAMS, DEFAULTS).toString()).toBe('')
  })

  it('round-trips every field', () => {
    const query =
      'q=acme&source=upwork%2Cdirect&tags=vip%2Cweb&archived=all&sort=-unpaidCents&page=3&size=50'
    const state = parse(query)

    expect(toClientListParams(state)).toEqual({
      page: 2,
      pageSize: 50,
      sort: { field: 'unpaidCents', direction: 'desc' },
      search: 'acme',
      filters: { sources: ['upwork', 'direct'], tags: ['vip', 'web'], archived: 'all' },
    })
    expect(writeUrlState(CLIENT_LIST_URL_PARAMS, state).toString()).toBe(query)
  })

  it('ignores invalid values', () => {
    expect(parse('source=fax,upwork&archived=maybe&sort=-password&page=0&size=7')).toEqual({
      ...DEFAULTS,
      sources: ['upwork'],
    })
    expect(parse('page=2.5').page).toBe(0)
    expect(parse('sort=--name').sort).toEqual(DEFAULTS.sort)
  })

  it('reports active filters but not sort or paging', () => {
    expect(hasActiveFilters(parse('sort=name&page=2'))).toBe(false)
    expect(hasActiveFilters(parse('tags=vip'))).toBe(true)
    expect(hasActiveFilters(parse('archived=archived'))).toBe(true)
  })
})
