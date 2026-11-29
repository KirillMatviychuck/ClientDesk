import { ChevronDownIcon } from 'lucide-react'

import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

interface MultiSelectFilterProps<T extends string> {
  label: string
  options: readonly { value: T; label: string }[]
  selected: readonly T[]
  onChange: (next: T[]) => void
  emptyText?: string
  /** The last selected option cannot be unchecked. */
  keepOne?: boolean
}

export function MultiSelectFilter<T extends string>({
  label,
  options,
  selected,
  onChange,
  emptyText = 'No options',
  keepOne = false,
}: MultiSelectFilterProps<T>) {
  const toggle = (value: T, checked: boolean) =>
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
          options.map((option) => {
            const checked = selected.includes(option.value)
            return (
              <DropdownMenuCheckboxItem
                key={option.value}
                checked={checked}
                disabled={keepOne && checked && selected.length === 1}
                onCheckedChange={(next) => toggle(option.value, next)}
                // Keep the menu open to pick several values.
                onSelect={(event) => event.preventDefault()}
              >
                {option.label}
              </DropdownMenuCheckboxItem>
            )
          })
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
