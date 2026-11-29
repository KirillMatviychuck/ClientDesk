import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import type { ClientListParams } from '@/entities/client'

import { parseClientListParams, toClientListSearchParams } from './search-params'

type ParamsUpdate = Partial<Omit<ClientListParams, 'filters'>> & {
  filters?: Partial<ClientListParams['filters']>
}

/**
 * Client list state (search, filters, sort, page) stored in the URL.
 * Changing anything but the page resets to the first page.
 */
export function useClientListParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = useMemo(() => parseClientListParams(searchParams), [searchParams])

  const update = useCallback(
    (change: ParamsUpdate, options?: { replace?: boolean }) => {
      setSearchParams(
        (current) => {
          const previous = parseClientListParams(current)
          const next: ClientListParams = {
            ...previous,
            ...change,
            filters: { ...previous.filters, ...change.filters },
            page: change.page ?? 0,
          }
          return toClientListSearchParams(next)
        },
        { replace: options?.replace ?? false },
      )
    },
    [setSearchParams],
  )

  return [params, update] as const
}
