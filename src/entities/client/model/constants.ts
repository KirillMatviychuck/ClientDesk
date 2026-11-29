import type { ClientSource, ClientType } from './types'

export type ClientStatus = 'active' | 'archived'

/** Label and badge colors per status. Status is derived from `archived_at`. */
export const CLIENT_STATUS: Record<ClientStatus, { label: string; className: string }> = {
  active: {
    label: 'Active',
    className: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  },
  archived: {
    label: 'Archived',
    className: 'bg-muted text-muted-foreground',
  },
}

export function getClientStatus(client: { archivedAt: string | null }): ClientStatus {
  return client.archivedAt ? 'archived' : 'active'
}

export const CLIENT_SOURCES = [
  'upwork',
  'referral',
  'direct',
  'other',
] as const satisfies readonly ClientSource[]

export const CLIENT_SOURCE: Record<ClientSource, { label: string; className: string }> = {
  upwork: {
    label: 'Upwork',
    className: 'bg-green-500/10 text-green-700 dark:bg-green-500/15 dark:text-green-400',
  },
  referral: {
    label: 'Referral',
    className: 'bg-violet-500/10 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
  },
  direct: {
    label: 'Direct',
    className: 'bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400',
  },
  other: {
    label: 'Other',
    className: 'bg-muted text-muted-foreground',
  },
}

export const CLIENT_TYPES = ['company', 'individual'] as const satisfies readonly ClientType[]

export const CLIENT_TYPE_LABEL: Record<ClientType, string> = {
  company: 'Company',
  individual: 'Individual',
}
