import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'

import { CLIENT_SOURCE, type ClientSource } from '../model'

export function ClientSourceBadge({
  source,
  className,
}: {
  source: ClientSource
  className?: string
}) {
  const { label, className: colors } = CLIENT_SOURCE[source]
  return <Badge className={cn(colors, className)}>{label}</Badge>
}
