import { z } from 'zod'

import {
  CLIENT_ARCHIVE_FILTERS,
  CLIENT_SORT_FIELDS,
  CLIENT_SOURCES,
  type ClientArchiveFilter,
  type ClientListParams,
  type ClientSource,
} from '@/entities/client'
import { csvList, type UrlParams, type UrlStateOptions } from '@/shared/lib/url-state'

export const PAGE_SIZES = [10, 20, 50] as const

/** The client list state as it is kept in the URL: flat, one key per param. */
export interface ClientListUrlState {
  search: string
  sources: ClientSource[]
  tags: string[]
  archived: ClientArchiveFilter
  sort: ClientListParams['sort']
  /** Zero-based page index. */
  page: number
  pageSize: number
}

/** Sort is `field` (ascending) or `-field` (descending) in the URL. */
const sortSchema = z
  .string()
  .transform((raw) => ({
    field: raw.replace(/^-/, ''),
    direction: raw.startsWith('-') ? 'desc' : 'asc',
  }))
  .pipe(z.object({ field: z.enum(CLIENT_SORT_FIELDS), direction: z.enum(['asc', 'desc']) }))

/** URL keys and validation. The order here is the order of params in the URL. */
export const CLIENT_LIST_URL_PARAMS: UrlParams<ClientListUrlState> = {
  search: { key: 'q', schema: z.string().trim(), defaultValue: '' },
  sources: { key: 'source', schema: csvList(z.enum(CLIENT_SOURCES)), defaultValue: [] },
  tags: { schema: csvList(z.string()), defaultValue: [] },
  archived: { schema: z.enum(CLIENT_ARCHIVE_FILTERS), defaultValue: 'active' },
  sort: {
    schema: sortSchema,
    defaultValue: { field: 'createdAt', direction: 'desc' },
    encode: ({ field, direction }) => (direction === 'desc' ? `-${field}` : field),
  },
  // Pages are 1-based in the URL.
  page: {
    schema: z.coerce
      .number()
      .int()
      .min(1)
      .transform((page) => page - 1),
    defaultValue: 0,
    encode: (page) => String(page + 1),
  },
  pageSize: {
    key: 'size',
    schema: z.coerce.number().pipe(z.literal(PAGE_SIZES)),
    defaultValue: 20,
  },
}

/** Any change but the page itself goes back to the first page. */
export const CLIENT_LIST_URL_OPTIONS: UrlStateOptions<ClientListUrlState> = {
  resetOnChange: ['page'],
}

export function toClientListParams(state: ClientListUrlState): ClientListParams {
  return {
    page: state.page,
    pageSize: state.pageSize,
    sort: state.sort,
    search: state.search,
    filters: { sources: state.sources, tags: state.tags, archived: state.archived },
  }
}

export const DEFAULT_CLIENT_LIST_FILTERS = {
  search: '',
  sources: [],
  tags: [],
  archived: 'active',
} as const satisfies Partial<ClientListUrlState>

export function hasActiveFilters(state: ClientListUrlState): boolean {
  return (
    state.search !== '' ||
    state.sources.length > 0 ||
    state.tags.length > 0 ||
    state.archived !== DEFAULT_CLIENT_LIST_FILTERS.archived
  )
}
