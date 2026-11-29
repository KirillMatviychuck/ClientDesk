import { supabase, type Tables } from '@/shared/api'

import type {
  Client,
  ClientListItem,
  ClientListPage,
  ClientListParams,
  ClientSortField,
} from '../model'

type ClientListRow = Tables<'client_list'>

const SORT_COLUMN: Record<ClientSortField, keyof ClientListRow> = {
  name: 'name',
  primaryContactName: 'primary_contact_name',
  email: 'email',
  source: 'source',
  tags: 'tags',
  openDealsCents: 'open_deals_cents',
  unpaidCents: 'unpaid_cents',
  createdAt: 'created_at',
}

const LIST_COLUMNS =
  'id, name, type, email, source, tags, archived_at, created_at, currency, primary_contact_name, open_deals_cents, unpaid_cents'

/**
 * Escapes a search term for a LIKE pattern so `%`, `_` and `\` match literally.
 * PostgREST turns every `*` in a like pattern into `%`, so a literal star cannot
 * be matched; it becomes `_` (any one character), the closest match.
 */
function toLikeTerm(term: string): string {
  return term.replace(/[\\%_]/g, '\\$&').replaceAll('*', '_')
}

/**
 * Builds a PostgREST `or` filter for a case-insensitive substring search on
 * name, email and contact names (CLI-3). The value is double-quoted so commas
 * and parentheses in the term cannot break the filter syntax, and `"` and `\`
 * are backslash-escaped inside the quotes.
 */
export function buildClientSearchFilter(search: string): string | null {
  const term = search.trim()
  if (!term) return null
  const quoted = `"%${toLikeTerm(term).replace(/[\\"]/g, '\\$&')}%"`
  return ['name', 'email', 'contact_names'].map((column) => `${column}.ilike.${quoted}`).join(',')
}

/** One page of clients with server-side search, filters, sort and the total count. */
export async function fetchClients(params: ClientListParams): Promise<ClientListPage> {
  const { page, pageSize, sort, search, filters } = params
  const from = page * pageSize

  let query = supabase.from('client_list').select(LIST_COLUMNS, { count: 'exact' })

  const searchFilter = buildClientSearchFilter(search)
  if (searchFilter) query = query.or(searchFilter)
  if (filters.sources.length > 0) query = query.in('source', filters.sources)
  if (filters.tags.length > 0) query = query.contains('tags', filters.tags)
  // Both statuses (or none) means no status filter.
  if (filters.statuses.length === 1) {
    query =
      filters.statuses[0] === 'active'
        ? query.is('archived_at', null)
        : query.not('archived_at', 'is', null)
  }

  const { data, error, count } = await query
    .order(SORT_COLUMN[sort.field], { ascending: sort.direction === 'asc', nullsFirst: false })
    // Tie-breaker keeps pages stable when sort values repeat.
    .order('id', { ascending: true })
    .range(from, from + pageSize - 1)

  if (error) throw error
  return { rows: data.map(toClientListItem), total: count ?? 0 }
}

export async function fetchClientById(id: string): Promise<Client> {
  const { data, error } = await supabase.from('clients').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

/** Every tag used by the workspace's clients, sorted, for the tag filter. */
export async function fetchClientTags(): Promise<string[]> {
  const { data, error } = await supabase.from('clients').select('tags')
  if (error) throw error
  const tags = new Set(data.flatMap((row) => row.tags))
  return [...tags].sort((a, b) => a.localeCompare(b))
}

type ClientListSelection = Pick<
  ClientListRow,
  | 'id'
  | 'name'
  | 'type'
  | 'email'
  | 'source'
  | 'tags'
  | 'archived_at'
  | 'created_at'
  | 'currency'
  | 'primary_contact_name'
  | 'open_deals_cents'
  | 'unpaid_cents'
>

function toClientListItem(row: ClientListSelection): ClientListItem {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    email: row.email,
    source: row.source,
    tags: row.tags,
    archivedAt: row.archived_at,
    createdAt: row.created_at,
    currency: row.currency,
    primaryContactName: row.primary_contact_name,
    openDealsCents: row.open_deals_cents ?? 0,
    unpaidCents: row.unpaid_cents ?? 0,
  }
}
