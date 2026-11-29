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

/** Client status, derived from `archived_at`. */
export const CLIENT_STATUSES = ['active', 'archived'] as const
export type ClientStatus = (typeof CLIENT_STATUSES)[number]

export interface ClientListFilters {
  sources: ClientSource[]
  /** A client matches when it has every selected tag. */
  tags: string[]
  /**
   * Statuses to show. An empty list or every status shows all clients
   * (CLI-5: the list shows only active clients by default).
   */
  statuses: ClientStatus[]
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
