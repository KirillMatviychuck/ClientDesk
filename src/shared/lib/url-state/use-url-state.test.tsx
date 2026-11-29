import { act, render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { csvList } from './params'
import { parseUrlState, writeUrlState, type UrlParams } from './url-state'
import { useUrlState } from './use-url-state'

interface TableState {
  page: number
  search: string
  status: ('active' | 'archived')[]
  sort: 'name' | 'date'
}

const params: UrlParams<TableState> = {
  // 1-based in the URL, 0-based in the state.
  page: {
    schema: z.coerce
      .number()
      .int()
      .min(1)
      .transform((page) => page - 1),
    defaultValue: 0,
    encode: (page) => String(page + 1),
  },
  search: { key: 'q', schema: z.string().trim(), defaultValue: '' },
  status: { schema: csvList(z.enum(['active', 'archived'])), defaultValue: ['active'] },
  sort: { schema: z.enum(['name', 'date']), defaultValue: 'date' },
}

const DEFAULTS: TableState = { page: 0, search: '', status: ['active'], sort: 'date' }

const parse = (query: string) => parseUrlState(params, new URLSearchParams(query))

describe('parseUrlState', () => {
  it('uses defaults for an empty URL', () => {
    expect(parse('')).toEqual(DEFAULTS)
  })

  it('reads and converts valid values', () => {
    expect(parse('page=3&q=%20acme%20&status=archived,active&sort=name')).toEqual({
      page: 2,
      search: 'acme',
      status: ['archived', 'active'],
      sort: 'name',
    })
  })

  it('falls back to the default for each invalid value on its own', () => {
    expect(parse('page=0&sort=password')).toEqual(DEFAULTS)
    expect(parse('page=2.5&q=x').page).toBe(0)
    expect(parse('page=abc').page).toBe(0)
    expect(parse('page=-1').page).toBe(0)
    expect(parse('page=4&sort=nope')).toEqual({ ...DEFAULTS, page: 3 })
  })

  it('drops invalid and duplicate list items', () => {
    expect(parse('status=fax,archived,,archived').status).toEqual(['archived'])
  })

  it('uses the default for a list with no valid items', () => {
    expect(parse('status=fax').status).toEqual(['active'])
    expect(parse('status=,').status).toEqual(['active'])
  })
})

describe('writeUrlState', () => {
  it('writes nothing for the defaults', () => {
    expect(writeUrlState(params, DEFAULTS).toString()).toBe('')
  })

  it('omits defaults and empty values, and round-trips the rest', () => {
    const state: TableState = { page: 2, search: '50% off, (new)', status: [], sort: 'name' }
    const written = writeUrlState(params, state)

    expect(written.get('status')).toBeNull()
    expect(written.toString()).toBe('page=3&q=50%25+off%2C+%28new%29&sort=name')
    expect(parseUrlState(params, written)).toEqual({ ...state, status: ['active'] })
  })

  it('keeps params owned by other code', () => {
    const base = new URLSearchParams('tab=notes&page=9')
    expect(writeUrlState(params, { ...DEFAULTS, sort: 'name' }, base).toString()).toBe(
      'tab=notes&sort=name',
    )
  })
})

const OPTIONS = { resetOnChange: ['page'] } as const

function renderUrlState(url: string) {
  const result: { current: ReturnType<typeof useUrlState<TableState>> | null } = { current: null }

  function Probe() {
    result.current = useUrlState(params, OPTIONS)
    return null
  }

  const router = createMemoryRouter([{ path: '/clients', element: <Probe /> }], {
    initialEntries: [url],
  })
  render(<RouterProvider router={router} />)

  return {
    get state() {
      if (!result.current) throw new Error('Hook did not render')
      return result.current[0]
    },
    set: (...args: Parameters<ReturnType<typeof useUrlState<TableState>>[1]>) =>
      act(() => {
        if (!result.current) throw new Error('Hook did not render')
        result.current[1](...args)
      }),
    get search() {
      return router.state.location.search
    },
    go: (delta: number) => act(() => router.navigate(delta)),
  }
}

describe('useUrlState', () => {
  it('reads state from the URL', () => {
    const view = renderUrlState('/clients?q=acme&page=2')
    expect(view.state).toEqual({ ...DEFAULTS, search: 'acme', page: 1 })
  })

  it('resets the page when another value changes', () => {
    const view = renderUrlState('/clients?page=4')

    view.set({ status: ['archived'] })

    expect(view.state).toEqual({ ...DEFAULTS, status: ['archived'] })
    expect(view.search).toBe('?status=archived')
  })

  it('keeps the page when the update sets it or changes nothing', () => {
    const view = renderUrlState('/clients?page=4&sort=name')

    view.set({ sort: 'name' })
    expect(view.state.page).toBe(3)

    view.set({ page: 5, search: 'x' })
    expect(view.state).toEqual({ ...DEFAULTS, page: 5, search: 'x', sort: 'name' })
  })

  it('applies an updater function to the latest state', () => {
    const view = renderUrlState('/clients?status=archived')

    view.set((previous) => ({ status: [...previous.status, 'active'] }))

    expect(view.state.status).toEqual(['archived', 'active'])
  })

  it('composes two updates in the same tick', () => {
    const view = renderUrlState('/clients')

    view.set((previous) => ({ page: previous.page + 1 }))
    view.set((previous) => ({ page: previous.page + 1 }))

    expect(view.state.page).toBe(2)
  })

  it('restores earlier states with Back and Forward', async () => {
    const view = renderUrlState('/clients')

    view.set({ sort: 'name' })
    view.set({ page: 2 })
    expect(view.search).toBe('?page=3&sort=name')

    await view.go(-1)
    expect(view.state).toEqual({ ...DEFAULTS, sort: 'name' })

    await view.go(-1)
    expect(view.state).toEqual(DEFAULTS)

    await view.go(1)
    expect(view.state).toEqual({ ...DEFAULTS, sort: 'name' })
  })

  it('replaces the history entry when asked', async () => {
    const view = renderUrlState('/clients')

    view.set({ sort: 'name' })
    view.set({ search: 'a' }, { replace: true })
    view.set({ search: 'ab' }, { replace: true })
    expect(view.state.search).toBe('ab')

    await view.go(-1)
    expect(view.state).toEqual(DEFAULTS)
  })
})
