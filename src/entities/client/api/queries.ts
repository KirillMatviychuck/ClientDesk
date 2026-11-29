import { keepPreviousData, useQuery } from '@tanstack/react-query'

import type { ClientListParams } from '../model'
import { fetchClientById, fetchClients, fetchClientTags } from './client-api'
import { clientKeys } from './query-keys'

/** A page of the client list. Keeps the previous page on screen while the next loads. */
export function useClients(params: ClientListParams) {
  return useQuery({
    queryKey: clientKeys.list(params),
    queryFn: () => fetchClients(params),
    placeholderData: keepPreviousData,
  })
}

export function useClient(id: string) {
  return useQuery({
    queryKey: clientKeys.detail(id),
    queryFn: () => fetchClientById(id),
  })
}

export function useClientTags() {
  return useQuery({
    queryKey: clientKeys.tags(),
    queryFn: fetchClientTags,
    staleTime: 60_000,
  })
}
