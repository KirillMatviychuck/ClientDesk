import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DataTable, type DataTableProps } from './DataTable'
import type { DataTableColumnDef } from './features'

interface Row {
  id: string
  title: string
  size: number
}

const columns: DataTableColumnDef<Row>[] = [
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'size', header: 'Size', enableSorting: false },
]

const rows: Row[] = [
  { id: 'a', title: 'Alpha', size: 1 },
  { id: 'b', title: 'Beta', size: 2 },
]

function renderTable(props: Partial<DataTableProps<Row>> = {}) {
  const handlers = {
    onSortingChange: vi.fn(),
    onPaginationChange: vi.fn(),
    onRowSelectionChange: vi.fn(),
  }
  render(
    <DataTable<Row>
      label="Things"
      columns={columns}
      data={rows}
      getRowId={(row) => row.id}
      rowCount={45}
      sorting={[]}
      pagination={{ pageIndex: 1, pageSize: 20 }}
      emptyState={<p>Nothing here</p>}
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

describe('DataTable', () => {
  it('renders the current page rows and the range', () => {
    renderTable()
    const table = screen.getByRole('table', { name: 'Things' })
    expect(within(table).getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText(/21–40 of 45/)).toBeInTheDocument()
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument()
  })

  it('shows a skeleton while loading and the empty state without rows', () => {
    const { unmount } = render(
      <DataTable<Row>
        label="Things"
        columns={columns}
        data={[]}
        getRowId={(row) => row.id}
        rowCount={0}
        sorting={[]}
        onSortingChange={vi.fn()}
        pagination={{ pageIndex: 0, pageSize: 20 }}
        onPaginationChange={vi.fn()}
        emptyState={<p>Nothing here</p>}
        isLoading
      />,
    )
    expect(screen.getByRole('status', { name: 'Loading table' })).toBeInTheDocument()
    unmount()

    renderTable({ data: [], rowCount: 0 })
    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('requests server sorting and resets to the first page', async () => {
    const { onSortingChange, onPaginationChange } = renderTable()

    await userEvent.click(screen.getByRole('button', { name: 'Title' }))

    expect(onSortingChange).toHaveBeenCalledWith([{ id: 'title', desc: false }])
    expect(onPaginationChange).toHaveBeenCalledWith({ pageIndex: 0, pageSize: 20 })
    expect(screen.queryByRole('button', { name: 'Size' })).not.toBeInTheDocument()
  })

  it('marks the sorted column for assistive tech', () => {
    renderTable({ sorting: [{ id: 'title', desc: true }] })
    expect(screen.getByRole('columnheader', { name: 'Title' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
  })

  it('pages forward and back', async () => {
    const { onPaginationChange } = renderTable()

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPaginationChange).toHaveBeenLastCalledWith({ pageIndex: 2, pageSize: 20 })

    await userEvent.click(screen.getByRole('button', { name: 'Previous page' }))
    expect(onPaginationChange).toHaveBeenLastCalledWith({ pageIndex: 0, pageSize: 20 })
  })

  it('selects rows by id when selection is enabled', async () => {
    const { onRowSelectionChange } = renderTable({ rowSelection: { b: true } })

    expect(screen.getByText('1 selected')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Select all rows on this page' })).toHaveAttribute(
      'data-state',
      'indeterminate',
    )

    await userEvent.click(screen.getAllByRole('checkbox', { name: 'Select row' })[0]!)
    expect(onRowSelectionChange).toHaveBeenCalledWith({ a: true, b: true })
  })

  it('has no checkbox column without selection props', () => {
    renderTable()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })
})
