import { ChevronDownIcon, SearchIcon, XIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  CLIENT_SOURCE,
  CLIENT_SOURCES,
  useClientTags,
  type ClientArchiveFilter,
  type ClientListParams,
  type ClientSource,
} from '@/entities/client'
import { useDebouncedValue } from '@/shared/lib/hooks'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { Input } from '@/shared/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'

import { hasActiveFilters } from '../model'

const ARCHIVE_LABEL: Record<ClientArchiveFilter, string> = {
  active: 'Active',
  archived: 'Archived',
  all: 'All clients',
}

interface ClientsToolbarProps {
  params: ClientListParams
  onSearchChange: (search: string) => void
  onFiltersChange: (filters: Partial<ClientListParams['filters']>) => void
  onReset: () => void
}

export function ClientsToolbar({
  params,
  onSearchChange,
  onFiltersChange,
  onReset,
}: ClientsToolbarProps) {
  const { filters } = params
  const tagsQuery = useClientTags()

  // The input updates instantly; the URL (and the request) after a pause.
  const [search, setSearch] = useState(params.search)
  const [urlSearch, setUrlSearch] = useState(params.search)
  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  // The URL changed (back button, "Reset", or our own write): show its value
  // unless the input already says the same thing.
  if (params.search !== urlSearch) {
    setUrlSearch(params.search)
    if (params.search !== search.trim()) setSearch(params.search)
  }

  useEffect(() => {
    if (debouncedSearch !== params.search) onSearchChange(debouncedSearch)
    // Only a settled input writes to the URL; URL changes must not write back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch])

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative sm:w-72">
        <SearchIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email or contact"
          aria-label="Search clients"
          className="pl-8"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <MultiSelectFilter
          label="Source"
          options={CLIENT_SOURCES.map((source) => ({
            value: source,
            label: CLIENT_SOURCE[source].label,
          }))}
          selected={filters.sources}
          onChange={(sources) => onFiltersChange({ sources: sources as ClientSource[] })}
        />
        <MultiSelectFilter
          label="Tags"
          options={(tagsQuery.data ?? []).map((tag) => ({ value: tag, label: tag }))}
          selected={filters.tags}
          onChange={(tags) => onFiltersChange({ tags })}
          emptyText={tagsQuery.isPending ? 'Loading tags…' : 'No tags yet'}
        />
        <Select
          value={filters.archived}
          onValueChange={(archived) =>
            onFiltersChange({ archived: archived as ClientArchiveFilter })
          }
        >
          <SelectTrigger aria-label="Archive status" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(ARCHIVE_LABEL) as ClientArchiveFilter[]).map((value) => (
              <SelectItem key={value} value={value}>
                {ARCHIVE_LABEL[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasActiveFilters(params) && (
          <Button variant="ghost" onClick={onReset}>
            <XIcon aria-hidden />
            Reset
          </Button>
        )}
      </div>
    </div>
  )
}

interface MultiSelectFilterProps {
  label: string
  options: { value: string; label: string }[]
  selected: string[]
  onChange: (next: string[]) => void
  emptyText?: string
}

function MultiSelectFilter({
  label,
  options,
  selected,
  onChange,
  emptyText = 'No options',
}: MultiSelectFilterProps) {
  const toggle = (value: string, checked: boolean) =>
    onChange(checked ? [...selected, value] : selected.filter((item) => item !== value))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className={selected.length > 0 ? 'border-primary/50' : ''}>
          {label}
          {selected.length > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
              {selected.length}
            </span>
          )}
          <ChevronDownIcon aria-hidden className="text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-72 min-w-44 overflow-y-auto">
        {options.length === 0 ? (
          <DropdownMenuLabel className="font-normal text-muted-foreground">
            {emptyText}
          </DropdownMenuLabel>
        ) : (
          options.map((option) => (
            <DropdownMenuCheckboxItem
              key={option.value}
              checked={selected.includes(option.value)}
              onCheckedChange={(checked) => toggle(option.value, checked)}
              // Keep the menu open to pick several values.
              onSelect={(event) => event.preventDefault()}
            >
              {option.label}
            </DropdownMenuCheckboxItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
