import { z } from 'zod'

import { CLIENT_SORT_FIELDS, type ClientListParams } from '@/entities/client'
import { CLIENTS_FILTER_URL_PARAMS, type ClientsFilterValue } from '@/features/clients-filter'
import type { UrlParams, UrlStateOptions } from '@/shared/lib/url-state'

export const PAGE_SIZES = [10, 20, 50] as const

/** The client list state as it is kept in the URL: flat, one key per param. */
export interface ClientListUrlState extends ClientsFilterValue {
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
  ...CLIENTS_FILTER_URL_PARAMS,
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
    filters: { sources: state.sources, tags: state.tags, statuses: state.statuses },
  }
}
