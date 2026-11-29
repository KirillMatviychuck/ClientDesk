import { z } from 'zod'

import {
  CLIENT_SOURCES,
  CLIENT_STATUSES,
  type ClientListFilters,
  type ClientStatus,
} from '@/entities/client'
import { csvList, type UrlParams } from '@/shared/lib/url-state'

/** Everything the filter bar controls: the search text and the filters. */
export interface ClientsFilterValue extends ClientListFilters {
  search: string
}

const DEFAULT_STATUSES: ClientStatus[] = ['active']

export const DEFAULT_CLIENTS_FILTER: ClientsFilterValue = {
  search: '',
  sources: [],
  tags: [],
  statuses: DEFAULT_STATUSES,
}

/**
 * How the filters are stored in the URL, e.g. `?q=acme&source=upwork&status=archived`.
 * Spread into the list's own URL params next to sort and paging.
 */
export const CLIENTS_FILTER_URL_PARAMS: UrlParams<ClientsFilterValue> = {
  search: { key: 'q', schema: z.string().trim(), defaultValue: '' },
  sources: { key: 'source', schema: csvList(z.enum(CLIENT_SOURCES)), defaultValue: [] },
  tags: { schema: csvList(z.string()), defaultValue: [] },
  // An empty list is never stored: it reads back as the default.
  statuses: {
    key: 'status',
    schema: csvList(z.enum(CLIENT_STATUSES)),
    defaultValue: DEFAULT_STATUSES,
  },
}

function sameItems(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((item) => b.includes(item))
}

export function hasActiveClientsFilter(value: ClientsFilterValue): boolean {
  return (
    value.search !== '' ||
    value.sources.length > 0 ||
    value.tags.length > 0 ||
    !sameItems(value.statuses, DEFAULT_STATUSES)
  )
}
