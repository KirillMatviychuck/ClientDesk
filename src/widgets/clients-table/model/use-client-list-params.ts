import { useMemo } from 'react'

import { useUrlState } from '@/shared/lib/url-state'

import {
  CLIENT_LIST_URL_OPTIONS,
  CLIENT_LIST_URL_PARAMS,
  toClientListParams,
} from './search-params'

/**
 * Client list state (search, filters, sort, page) stored in the URL.
 * Changing anything but the page resets to the first page.
 */
export function useClientListParams() {
  const [state, setState] = useUrlState(CLIENT_LIST_URL_PARAMS, CLIENT_LIST_URL_OPTIONS)
  const params = useMemo(() => toClientListParams(state), [state])
  return { state, params, setState }
}
