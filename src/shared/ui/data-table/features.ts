import {
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/react-table'

/** Table features every DataTable uses. Consumers type their columns against these. */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
})

export type DataTableFeatures = typeof dataTableFeatures

/** Column definition for DataTable. Set `enableSorting: false` for columns the server cannot sort. */
export type DataTableColumnDef<TData extends RowData> = ColumnDef<DataTableFeatures, TData>

export type { PaginationState, RowSelectionState, SortingState }
