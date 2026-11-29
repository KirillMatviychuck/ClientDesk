import { formatMoney } from '@/shared/lib/money'

/** Placeholder for an empty cell. */
export function Muted() {
  return <span className="text-muted-foreground">—</span>
}

export function Money({ cents, currency }: { cents: number; currency: string }) {
  return cents > 0 ? (
    <span className="tabular-nums">{formatMoney(cents, currency)}</span>
  ) : (
    <Muted />
  )
}
