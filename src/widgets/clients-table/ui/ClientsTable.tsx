import { SearchXIcon, UsersIcon } from 'lucide-react'
import { useState } from 'react'

import { useClients, type ClientListItem, type ClientSortField } from '@/entities/client'
import {
  ClientsFilterBar,
  DEFAULT_CLIENTS_FILTER,
  hasActiveClientsFilter,
} from '@/features/clients-filter'
import { Button } from '@/shared/ui/button'
import {
  DataTable,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { ErrorState } from '@/shared/ui/error-state'

import { CLIENT_LIST_URL_PARAMS, PAGE_SIZES, useClientListParams } from '../model'
import { clientColumns } from './columns'

/** Searchable, filterable, server-paged client list (CLI-3). State lives in the URL. */
export function ClientsTable() {
  const { state, params, setState } = useClientListParams()
  const query = useClients(params)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const sorting: SortingState = [{ id: params.sort.field, desc: params.sort.direction === 'desc' }]
  const pagination: PaginationState = { pageIndex: params.page, pageSize: params.pageSize }

  const handleSortingChange = (next: SortingState) => {
    const [first] = next
    // Sorting is never removed: a third click goes back to the default order.
    setState({
      sort: first
        ? { field: first.id as ClientSortField, direction: first.desc ? 'desc' : 'asc' }
        : CLIENT_LIST_URL_PARAMS.sort.defaultValue,
    })
  }

  const handlePaginationChange = (next: PaginationState) =>
    setState({ page: next.pageIndex, pageSize: next.pageSize })

  const resetFilters = () => setState(DEFAULT_CLIENTS_FILTER)

  const filtered = hasActiveClientsFilter(state)

  return (
    <div className="space-y-4">
      <ClientsFilterBar
        value={state}
        // Typing replaces the history entry so Back skips the keystrokes.
        onSearchChange={(search) => setState({ search }, { replace: true })}
        onChange={(patch) => setState(patch)}
      />

      {query.isError && !query.data ? (
        <ErrorState
          description="We could not load your clients. Check your connection and try again."
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      ) : (
        <DataTable<ClientListItem>
          label="Clients"
          columns={clientColumns}
          data={query.data?.rows ?? []}
          getRowId={(client) => client.id}
          rowCount={query.data?.total ?? 0}
          sorting={sorting}
          onSortingChange={handleSortingChange}
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
          pageSizeOptions={PAGE_SIZES}
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
          isLoading={query.isPending}
          isFetching={query.isPlaceholderData}
          emptyState={
            filtered ? (
              <EmptyState
                icon={SearchXIcon}
                title="No clients match"
                description="Try a different search or clear the filters."
                action={
                  <Button variant="outline" onClick={resetFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={UsersIcon}
                title="No clients yet"
                description="Clients you add will appear here."
              />
            )
          }
        />
      )}
    </div>
  )
}
