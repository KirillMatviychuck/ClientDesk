import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import {
  applyUrlStateUpdate,
  parseUrlState,
  writeUrlState,
  type UrlParams,
  type UrlStateOptions,
} from './url-state'

export type UrlStateUpdate<S> = Partial<S> | ((previous: S) => Partial<S>)

export interface SetUrlStateOptions {
  /** Replace the history entry instead of pushing one (e.g. while typing). */
  replace?: boolean
}

/**
 * Typed state stored in URL search params, validated with Zod.
 *
 * Pass `params` and `options` as module-level constants: new objects on every
 * render would parse the URL again and give a new setter each time.
 * Each update is one `setSearchParams` call, so Back and Forward step through
 * the pushed states.
 */
export function useUrlState<S extends object>(
  params: UrlParams<S>,
  options: UrlStateOptions<NoInfer<S>> = {},
) {
  const [searchParams, setSearchParams] = useSearchParams()
  const state = useMemo(() => parseUrlState(params, searchParams), [params, searchParams])

  const { resetOnChange } = options
  const setState = useCallback(
    (update: UrlStateUpdate<S>, setOptions?: SetUrlStateOptions) => {
      setSearchParams(
        (current) => {
          const previous = parseUrlState(params, current)
          const patch = typeof update === 'function' ? update(previous) : update
          const next = applyUrlStateUpdate(params, previous, patch, { resetOnChange })
          return writeUrlState(params, next, current)
        },
        { replace: setOptions?.replace ?? false },
      )
    },
    [params, setSearchParams, resetOnChange],
  )

  return [state, setState] as const
}
