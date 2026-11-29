import {
  FlexRender,
  functionalUpdate,
  useTable,
  type Header,
  type OnChangeFn,
  type RowData,
} from '@tanstack/react-table'
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'

import { cn } from '@/shared/lib/utils'
import { Checkbox } from '@/shared/ui/checkbox'
import { TableSkeleton } from '@/shared/ui/skeletons'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'

import { DataTablePagination } from './DataTablePagination'
import {
  dataTableFeatures,
  type DataTableColumnDef,
  type DataTableFeatures,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from './features'

const DEFAULT_PAGE_SIZES = [10, 20, 50] as const

export interface DataTableProps<TData extends RowData> {
  columns: DataTableColumnDef<TData>[]
  /** Rows of the current page only: sorting and pagination happen on the server. */
  data: TData[]
  getRowId: (row: TData) => string
  /** Total rows across all pages. */
  rowCount: number

  sorting: SortingState
  onSortingChange: (next: SortingState) => void
  pagination: PaginationState
  onPaginationChange: (next: PaginationState) => void
  pageSizeOptions?: readonly number[]

  /** Pass both to show a checkbox column. Keys are row ids, so a selection survives paging. */
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (next: RowSelectionState) => void

  /** First load, no rows yet: renders a skeleton. */
  isLoading?: boolean
  /** Refetching with the previous rows on screen (e.g. the next page): dims the body. */
  isFetching?: boolean
  /** Shown instead of the table when there are no rows. */
  emptyState: ReactNode
  /** Accessible name of the table, e.g. "Clients". */
  label: string
}

/** Turns a callback of the next value into TanStack's updater-style handler. */
function toOnChange<T>(current: T, onChange: (next: T) => void): OnChangeFn<T> {
  return (updater) => onChange(functionalUpdate(updater, current))
}

/**
 * Generic server-driven table: controlled sorting (one column), pagination and
 * optional row selection, with skeleton and empty states. Knows nothing about
 * the data it renders.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  rowCount,
  sorting,
  onSortingChange,
  pagination,
  onPaginationChange,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  rowSelection,
  onRowSelectionChange,
  isLoading = false,
  isFetching = false,
  emptyState,
  label,
}: DataTableProps<TData>) {
  const selectable = rowSelection !== undefined && onRowSelectionChange !== undefined

  const allColumns = useMemo(
    () => (selectable ? [selectionColumn<TData>(), ...columns] : columns),
    [selectable, columns],
  )

  const table = useTable({
    features: dataTableFeatures,
    columns: allColumns,
    data,
    getRowId: (row) => getRowId(row),
    rowCount,
    state: { sorting, pagination, rowSelection: rowSelection ?? {} },
    manualSorting: true,
    manualPagination: true,
    enableMultiSort: false,
    enableRowSelection: selectable,
    onSortingChange: toOnChange(sorting, (next) => {
      onSortingChange(next)
      // A new order makes the current page meaningless: go back to the first.
      if (pagination.pageIndex !== 0) onPaginationChange({ ...pagination, pageIndex: 0 })
    }),
    onPaginationChange: toOnChange(pagination, onPaginationChange),
    onRowSelectionChange: toOnChange(rowSelection ?? {}, (next) => onRowSelectionChange?.(next)),
  })

  if (isLoading) {
    return <TableSkeleton rows={Math.min(pagination.pageSize, 8)} columns={allColumns.length} />
  }

  if (data.length === 0 && rowCount === 0) return <>{emptyState}</>

  const selectedCount = rowSelection ? Object.values(rowSelection).filter(Boolean).length : 0

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border">
        <Table aria-label={label} aria-busy={isFetching || undefined}>
          <TableHeader className="bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    aria-sort={ariaSort(header)}
                    className="first:pl-4 last:pr-4"
                  >
                    {header.isPlaceholder ? null : <HeaderContent header={header} />}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className={cn('transition-opacity', isFetching && 'opacity-60')}>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className="first:pl-4 last:pr-4">
                    <FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination
        pagination={pagination}
        rowCount={rowCount}
        pageSizeOptions={pageSizeOptions}
        selectedCount={selectedCount}
        onPaginationChange={onPaginationChange}
      />
    </div>
  )
}

type DataTableHeader<TData extends RowData> = Header<DataTableFeatures, TData, unknown>

function ariaSort<TData extends RowData>(header: DataTableHeader<TData>) {
  if (!header.column.getCanSort()) return undefined
  const sorted = header.column.getIsSorted()
  if (sorted === 'asc') return 'ascending'
  if (sorted === 'desc') return 'descending'
  return 'none'
}

function HeaderContent<TData extends RowData>({ header }: { header: DataTableHeader<TData> }) {
  const content = <FlexRender header={header} />
  if (!header.column.getCanSort()) return content

  const sorted = header.column.getIsSorted()
  const Icon = sorted === 'asc' ? ArrowUpIcon : sorted === 'desc' ? ArrowDownIcon : ArrowUpDownIcon

  return (
    <button
      type="button"
      onClick={header.column.getToggleSortingHandler()}
      className="-ml-2 inline-flex h-8 items-center gap-1.5 rounded-md px-2 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      {content}
      <Icon
        aria-hidden
        className={cn('size-3.5', sorted ? 'text-foreground' : 'text-muted-foreground/60')}
      />
    </button>
  )
}

function selectionColumn<TData extends RowData>(): DataTableColumnDef<TData> {
  return {
    id: '__select',
    enableSorting: false,
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all rows on this page"
        checked={
          table.getIsAllPageRowsSelected()
            ? true
            : table.getIsSomePageRowsSelected()
              ? 'indeterminate'
              : false
        }
        onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked === true)}
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        aria-label="Select row"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onCheckedChange={(checked) => row.toggleSelected(checked === true)}
      />
    ),
  }
}
