import type { Enums, Tables } from '@/shared/api'

export type Client = Tables<'clients'>
export type ClientType = Enums<'client_type'>
export type ClientSource = Enums<'client_source'>

/** A row of the client list: the client plus aggregates from `client_list`. */
export interface ClientListItem {
  id: string
  name: string
  type: ClientType
  email: string | null
  source: ClientSource
  tags: string[]
  archivedAt: string | null
  createdAt: string
  currency: Enums<'currency_code'>
  primaryContactName: string | null
  openDealsCents: number
  unpaidCents: number
}

/** Columns the client list can be sorted by. */
export const CLIENT_SORT_FIELDS = [
  'name',
  'primaryContactName',
  'email',
  'source',
  'tags',
  'openDealsCents',
  'unpaidCents',
  'createdAt',
] as const
export type ClientSortField = (typeof CLIENT_SORT_FIELDS)[number]

export type SortDirection = 'asc' | 'desc'

/** Which clients to show by archive state (CLI-3, CLI-5: archived are hidden by default). */
export const CLIENT_ARCHIVE_FILTERS = ['active', 'archived', 'all'] as const
export type ClientArchiveFilter = (typeof CLIENT_ARCHIVE_FILTERS)[number]

export interface ClientListFilters {
  sources: ClientSource[]
  /** A client matches when it has every selected tag. */
  tags: string[]
  archived: ClientArchiveFilter
}

export interface ClientListParams {
  /** Zero-based page index. */
  page: number
  pageSize: number
  sort: { field: ClientSortField; direction: SortDirection }
  search: string
  filters: ClientListFilters
}

export interface ClientListPage {
  rows: ClientListItem[]
  total: number
}
