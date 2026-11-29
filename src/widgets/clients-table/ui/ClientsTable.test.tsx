import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type * as ClientEntity from '@/entities/client'
import type { ClientListItem, ClientListParams } from '@/entities/client'

const useClients = vi.fn()
const refetch = vi.fn()

vi.mock('@/entities/client', async (importOriginal) => ({
  ...(await importOriginal<typeof ClientEntity>()),
  useClients: (params: ClientListParams) => useClients(params) as unknown,
  useClientTags: () => ({ data: ['vip'], isPending: false }),
}))

vi.mock('@/shared/api', () => ({ supabase: {} }))

const { ClientsTable } = await import('./ClientsTable')

const acme: ClientListItem = {
  id: 'c1',
  name: 'Acme',
  type: 'company',
  email: 'hi@acme.test',
  source: 'upwork',
  tags: ['vip', 'web', 'retainer'],
  archivedAt: null,
  createdAt: '2026-11-01T10:00:00Z',
  currency: 'USD',
  primaryContactName: 'Jane',
  openDealsCents: 150000,
  unpaidCents: 0,
}

function LocationProbe() {
  return <output data-testid="search">{useLocation().search}</output>
}

function renderAt(url: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/clients',
        element: (
          <>
            <ClientsTable />
            <LocationProbe />
          </>
        ),
      },
      { path: '/clients/:id', element: <p>Details</p> },
    ],
    { initialEntries: [url] },
  )
  render(<RouterProvider router={router} />)
}

const success = (rows: ClientListItem[], total = rows.length) => ({
  data: { rows, total },
  isPending: false,
  isError: false,
  isPlaceholderData: false,
  isFetching: false,
  refetch,
})

describe('ClientsTable', () => {
  beforeEach(() => {
    useClients.mockReset()
    refetch.mockReset()
  })

  it('reads its state from the URL and renders rows', () => {
    useClients.mockReturnValue(success([acme], 41))
    renderAt('/clients?q=acme&source=upwork&sort=name&page=2')

    expect(useClients).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 1,
        search: 'acme',
        sort: { field: 'name', direction: 'asc' },
        filters: { sources: ['upwork'], tags: [], statuses: ['active'] },
      }),
    )
    expect(screen.getByRole('link', { name: 'Acme' })).toHaveAttribute('href', '/clients/c1')
    expect(screen.getByText('$1,500.00')).toBeInTheDocument()
    expect(screen.getByText('+1')).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search clients' })).toHaveValue('acme')
  })

  it('writes sorting to the URL and resets the page', async () => {
    useClients.mockReturnValue(success([acme], 41))
    renderAt('/clients?page=2')

    await userEvent.click(screen.getByRole('button', { name: 'Unpaid' }))

    expect(screen.getByTestId('search')).toHaveTextContent('?sort=-unpaidCents')
  })

  it('shows an error with a working retry', async () => {
    useClients.mockReturnValue({ ...success([]), data: undefined, isError: true })
    renderAt('/clients')

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(refetch).toHaveBeenCalled()
  })

  it('offers to clear filters when nothing matches', async () => {
    useClients.mockReturnValue(success([]))
    renderAt('/clients?q=zzz&status=active,archived')

    expect(screen.getByText('No clients match')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByTestId('search')).toBeEmptyDOMElement()
    expect(screen.getByRole('searchbox', { name: 'Search clients' })).toHaveValue('')
  })

  it('shows the first-run empty state without filters', () => {
    useClients.mockReturnValue(success([]))
    renderAt('/clients')
    expect(screen.getByText('No clients yet')).toBeInTheDocument()
  })
})
