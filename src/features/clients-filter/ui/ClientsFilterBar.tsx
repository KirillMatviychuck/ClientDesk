import { SearchIcon, XIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  CLIENT_SOURCE,
  CLIENT_SOURCES,
  CLIENT_STATUS,
  CLIENT_STATUSES,
  useClientTags,
} from '@/entities/client'
import { useDebouncedValue } from '@/shared/lib/hooks'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'

import { DEFAULT_CLIENTS_FILTER, hasActiveClientsFilter, type ClientsFilterValue } from '../model'
import { MultiSelectFilter } from './MultiSelectFilter'

const SEARCH_DEBOUNCE_MS = 300

const SOURCE_OPTIONS = CLIENT_SOURCES.map((value) => ({
  value,
  label: CLIENT_SOURCE[value].label,
}))
const STATUS_OPTIONS = CLIENT_STATUSES.map((value) => ({
  value,
  label: CLIENT_STATUS[value].label,
}))

interface ClientsFilterBarProps {
  value: ClientsFilterValue
  /** Called once the search input settles. */
  onSearchChange: (search: string) => void
  /** Called for filter changes and for "Reset". */
  onChange: (patch: Partial<ClientsFilterValue>) => void
}

/** Search, source, tag and status filters for the client list (CLI-3). */
export function ClientsFilterBar({ value, onSearchChange, onChange }: ClientsFilterBarProps) {
  const tagsQuery = useClientTags()

  // The input updates instantly; the parent (and the request) after a pause.
  const [search, setSearch] = useState(value.search)
  const [appliedSearch, setAppliedSearch] = useState(value.search)
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS)

  // The value changed from outside (Back button, "Reset", or our own write):
  // show it unless the input already says the same thing.
  if (value.search !== appliedSearch) {
    setAppliedSearch(value.search)
    if (value.search !== search.trim()) setSearch(value.search)
  }

  useEffect(() => {
    if (debouncedSearch !== value.search) onSearchChange(debouncedSearch)
    // Only a settled input reports; outside changes must not report back.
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
          label="Status"
          options={STATUS_OPTIONS}
          selected={value.statuses}
          onChange={(statuses) => onChange({ statuses })}
          // With nothing selected the list would fall back to active only.
          keepOne
        />
        <MultiSelectFilter
          label="Source"
          options={SOURCE_OPTIONS}
          selected={value.sources}
          onChange={(sources) => onChange({ sources })}
        />
        <MultiSelectFilter
          label="Tags"
          options={(tagsQuery.data ?? []).map((tag) => ({ value: tag, label: tag }))}
          selected={value.tags}
          onChange={(tags) => onChange({ tags })}
          emptyText={tagsQuery.isPending ? 'Loading tags…' : 'No tags yet'}
        />
        {hasActiveClientsFilter(value) && (
          <Button variant="ghost" onClick={() => onChange(DEFAULT_CLIENTS_FILTER)}>
            <XIcon aria-hidden />
            Reset
          </Button>
        )}
      </div>
    </div>
  )
}
