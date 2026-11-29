import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'

import { CLIENT_STATUS, type ClientStatus } from '../model'

export function ClientStatusBadge({
  status,
  className,
}: {
  status: ClientStatus
  className?: string
}) {
  const { label, className: colors } = CLIENT_STATUS[status]
  return <Badge className={cn(colors, className)}>{label}</Badge>
}
