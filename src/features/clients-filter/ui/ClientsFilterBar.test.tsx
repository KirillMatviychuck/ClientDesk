import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type * as ClientEntity from '@/entities/client'

import { DEFAULT_CLIENTS_FILTER, type ClientsFilterValue } from '../model'

vi.mock('@/shared/api', () => ({ supabase: {} }))
vi.mock('@/entities/client', async (importOriginal) => ({
  ...(await importOriginal<typeof ClientEntity>()),
  useClientTags: () => ({ data: ['vip'], isPending: false }),
}))

const { ClientsFilterBar } = await import('./ClientsFilterBar')

function renderBar(value: Partial<ClientsFilterValue> = {}) {
  const onChange = vi.fn()
  const onSearchChange = vi.fn()
  const props = { onChange, onSearchChange }
  const view = render(
    <ClientsFilterBar value={{ ...DEFAULT_CLIENTS_FILTER, ...value }} {...props} />,
  )
  const rerender = (next: Partial<ClientsFilterValue>) =>
    view.rerender(<ClientsFilterBar value={{ ...DEFAULT_CLIENTS_FILTER, ...next }} {...props} />)
  return { onChange, onSearchChange, rerender }
}

describe('ClientsFilterBar', () => {
  afterEach(() => vi.useRealTimers())

  it('reports the trimmed search once typing pauses for 300 ms', () => {
    vi.useFakeTimers()
    const { onSearchChange } = renderBar()
    const input = screen.getByRole('searchbox', { name: 'Search clients' })

    fireEvent.change(input, { target: { value: ' 50%' } })
    act(() => {
      vi.advanceTimersByTime(200)
    })
    fireEvent.change(input, { target: { value: ' 50% (a), ' } })
    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(onSearchChange).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(onSearchChange).toHaveBeenCalledOnce()
    expect(onSearchChange).toHaveBeenCalledWith('50% (a),')
  })

  it('shows a search value that changes from outside (Back button)', () => {
    const { rerender } = renderBar({ search: 'acme' })
    rerender({ search: 'globex' })
    expect(screen.getByRole('searchbox', { name: 'Search clients' })).toHaveValue('globex')
  })

  it('adds a status and keeps the last one selected', async () => {
    const user = userEvent.setup()
    const { onChange } = renderBar()

    await user.click(screen.getByRole('button', { name: /Status/ }))
    expect(screen.getByRole('menuitemcheckbox', { name: 'Active' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )

    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Archived' }))
    expect(onChange).toHaveBeenCalledWith({ statuses: ['active', 'archived'] })
  })

  it('shows Reset only with active filters and resets everything', async () => {
    const user = userEvent.setup()
    const { onChange, rerender } = renderBar()
    expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument()

    rerender({ search: 'x', statuses: ['archived'], tags: ['vip'] })
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(onChange).toHaveBeenCalledWith(DEFAULT_CLIENTS_FILTER)
  })
})
