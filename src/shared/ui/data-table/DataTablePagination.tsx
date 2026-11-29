import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

import type { PaginationState } from './features'

interface DataTablePaginationProps {
  pagination: PaginationState
  rowCount: number
  pageSizeOptions: readonly number[]
  selectedCount: number
  onPaginationChange: (next: PaginationState) => void
}

export function DataTablePagination({
  pagination,
  rowCount,
  pageSizeOptions,
  selectedCount,
  onPaginationChange,
}: DataTablePaginationProps) {
  const { pageIndex, pageSize } = pagination
  const pageCount = Math.max(1, Math.ceil(rowCount / pageSize))
  const first = rowCount === 0 ? 0 : pageIndex * pageSize + 1
  const last = Math.min(rowCount, (pageIndex + 1) * pageSize)

  return (
    <div className="flex flex-col-reverse gap-3 px-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <p aria-live="polite">
        {selectedCount > 0 && (
          <span className="mr-3 text-foreground">{selectedCount} selected</span>
        )}
        {first}–{last} of {rowCount}
      </p>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span aria-hidden className="hidden sm:inline">
            Rows per page
          </span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => onPaginationChange({ pageIndex: 0, pageSize: Number(value) })}
          >
            <SelectTrigger size="sm" className="w-18" aria-label="Rows per page">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span className="whitespace-nowrap">
          Page {pageIndex + 1} of {pageCount}
        </span>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous page"
            disabled={pageIndex === 0}
            onClick={() => onPaginationChange({ pageIndex: pageIndex - 1, pageSize })}
          >
            <ChevronLeftIcon aria-hidden />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next page"
            disabled={pageIndex + 1 >= pageCount}
            onClick={() => onPaginationChange({ pageIndex: pageIndex + 1, pageSize })}
          >
            <ChevronRightIcon aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  )
}
