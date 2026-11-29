import { getInitials } from '@/shared/lib/text'
import { cn } from '@/shared/lib/utils'

/** Initials in a circle. Decorative: the client name is always shown next to it. */
export function ClientAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary',
        className,
      )}
    >
      {getInitials(name)}
    </span>
  )
}
