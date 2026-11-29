import type { z } from 'zod'

/** How one piece of state is read from and written to a URL search param. */
export interface UrlParam<T> {
  /** The search param name. Defaults to the state key. */
  key?: string
  /**
   * Validates the raw string from the URL and turns it into the value.
   * A missing param or a value that fails validation gives `defaultValue`.
   */
  schema: z.ZodType<T>
  defaultValue: T
  /** Turns the value back into a string. Defaults to `String(value)`; arrays join with commas. */
  encode?: (value: T) => string
}

export type UrlParams<S> = { readonly [K in keyof S]: UrlParam<S[K]> }

function encodeValue<T>(param: UrlParam<T>, value: T): string {
  if (param.encode) return param.encode(value)
  return Array.isArray(value) ? value.join(',') : String(value)
}

function keysOf<S extends object>(params: UrlParams<S>): (keyof S & string)[] {
  return Object.keys(params) as (keyof S & string)[]
}

/** Reads the state from search params. Missing or invalid values fall back to defaults. */
export function parseUrlState<S extends object>(
  params: UrlParams<S>,
  searchParams: URLSearchParams,
): S {
  const state = {} as S
  for (const name of keysOf(params)) {
    const param = params[name]
    const raw = searchParams.get(param.key ?? name)
    const result = raw === null ? null : param.schema.safeParse(raw)
    state[name] = result?.success ? result.data : param.defaultValue
  }
  return state
}

/**
 * Writes the state into a copy of `base`. Params that belong to other code are
 * kept. A value equal to its default, or one that encodes to an empty string,
 * is left out of the URL to keep links short.
 */
export function writeUrlState<S extends object>(
  params: UrlParams<S>,
  state: NoInfer<S>,
  base: URLSearchParams = new URLSearchParams(),
): URLSearchParams {
  const next = new URLSearchParams(base)
  for (const name of keysOf(params)) next.delete(params[name].key ?? name)

  for (const name of keysOf(params)) {
    const param = params[name]
    const encoded = encodeValue(param, state[name])
    if (encoded === '' || encoded === encodeValue(param, param.defaultValue)) continue
    next.set(param.key ?? name, encoded)
  }
  return next
}

export interface UrlStateOptions<S> {
  /**
   * Keys that go back to their default when any other key changes, unless the
   * same update sets them. Typically the page number when filters change.
   */
  resetOnChange?: readonly (keyof S & string)[]
}

/**
 * Applies a partial update to the state. A key counts as changed only when its
 * URL form changes, so writing the same filter again keeps the page.
 */
export function applyUrlStateUpdate<S extends object>(
  params: UrlParams<S>,
  previous: NoInfer<S>,
  update: Partial<NoInfer<S>>,
  options: UrlStateOptions<NoInfer<S>> = {},
): S {
  const next: S = { ...previous, ...update }
  const resetKeys = options.resetOnChange ?? []

  const changed = keysOf(params).some(
    (name) =>
      !resetKeys.includes(name) &&
      name in update &&
      encodeValue(params[name], previous[name]) !== encodeValue(params[name], next[name]),
  )
  if (changed) {
    for (const name of resetKeys) {
      if (!(name in update)) next[name] = params[name].defaultValue
    }
  }
  return next
}
