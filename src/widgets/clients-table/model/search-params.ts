import {
  CLIENT_ARCHIVE_FILTERS,
  CLIENT_SORT_FIELDS,
  CLIENT_SOURCES,
  type ClientArchiveFilter,
  type ClientListParams,
  type ClientSortField,
  type ClientSource,
} from '@/entities/client'

export const PAGE_SIZES = [10, 20, 50] as const
const DEFAULT_PAGE_SIZE = 20

export const DEFAULT_CLIENT_LIST_PARAMS: ClientListParams = {
  page: 0,
  pageSize: DEFAULT_PAGE_SIZE,
  sort: { field: 'createdAt', direction: 'desc' },
  search: '',
  filters: { sources: [], tags: [], archived: 'active' },
}

/** URL keys. Pages are 1-based in the URL; sort is `field` or `-field` (descending). */
const KEY = {
  search: 'q',
  sources: 'source',
  tags: 'tags',
  archived: 'archived',
  sort: 'sort',
  page: 'page',
  pageSize: 'size',
} as const

function isOneOf<T extends string>(values: readonly T[], value: string): value is T {
  return (values as readonly string[]).includes(value)
}

function readList(params: URLSearchParams, key: string): string[] {
  const raw = params.get(key)
  if (!raw) return []
  return [
    ...new Set(
      raw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ]
}

/** Reads the table state from the URL. Unknown or invalid values fall back to defaults. */
export function parseClientListParams(params: URLSearchParams): ClientListParams {
  const defaults = DEFAULT_CLIENT_LIST_PARAMS

  const rawSort = params.get(KEY.sort) ?? ''
  const descending = rawSort.startsWith('-')
  const sortField = descending ? rawSort.slice(1) : rawSort
  const sort = isOneOf<ClientSortField>(CLIENT_SORT_FIELDS, sortField)
    ? { field: sortField, direction: descending ? ('desc' as const) : ('asc' as const) }
    : defaults.sort

  const pageSize = Number(params.get(KEY.pageSize))
  const page = Number(params.get(KEY.page))
  const archived = params.get(KEY.archived) ?? ''

  return {
    page: Number.isInteger(page) && page >= 1 ? page - 1 : defaults.page,
    pageSize: (PAGE_SIZES as readonly number[]).includes(pageSize) ? pageSize : defaults.pageSize,
    sort,
    search: (params.get(KEY.search) ?? '').trim(),
    filters: {
      sources: readList(params, KEY.sources).filter((source): source is ClientSource =>
        isOneOf(CLIENT_SOURCES, source),
      ),
      tags: readList(params, KEY.tags),
      archived: isOneOf<ClientArchiveFilter>(CLIENT_ARCHIVE_FILTERS, archived)
        ? archived
        : defaults.filters.archived,
    },
  }
}

/** Writes the table state to URL params, omitting defaults to keep links short. */
export function toClientListSearchParams(state: ClientListParams): URLSearchParams {
  const defaults = DEFAULT_CLIENT_LIST_PARAMS
  const params = new URLSearchParams()

  if (state.search) params.set(KEY.search, state.search)
  if (state.filters.sources.length) params.set(KEY.sources, state.filters.sources.join(','))
  if (state.filters.tags.length) params.set(KEY.tags, state.filters.tags.join(','))
  if (state.filters.archived !== defaults.filters.archived) {
    params.set(KEY.archived, state.filters.archived)
  }
  const { field, direction } = state.sort
  if (field !== defaults.sort.field || direction !== defaults.sort.direction) {
    params.set(KEY.sort, direction === 'desc' ? `-${field}` : field)
  }
  if (state.page !== defaults.page) params.set(KEY.page, String(state.page + 1))
  if (state.pageSize !== defaults.pageSize) params.set(KEY.pageSize, String(state.pageSize))
  return params
}

export function hasActiveFilters(state: ClientListParams): boolean {
  const defaults = DEFAULT_CLIENT_LIST_PARAMS.filters
  return (
    state.search !== '' ||
    state.filters.sources.length > 0 ||
    state.filters.tags.length > 0 ||
    state.filters.archived !== defaults.archived
  )
}
