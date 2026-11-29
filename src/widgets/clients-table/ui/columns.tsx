import { Link } from 'react-router'

import {
  CLIENT_TYPE_LABEL,
  ClientAvatar,
  ClientSourceBadge,
  ClientStatusBadge,
  getClientStatus,
  type ClientListItem,
} from '@/entities/client'
import { formatDate } from '@/shared/lib/date'
import { buildPath } from '@/shared/routes'
import { Badge } from '@/shared/ui/badge'
import type { DataTableColumnDef } from '@/shared/ui/data-table'

import { Money, Muted } from './cells'

const MAX_VISIBLE_TAGS = 2

/** Column ids match `ClientSortField`, so table sorting maps 1:1 to the API. */
export const clientColumns: DataTableColumnDef<ClientListItem>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row: { original: client } }) => (
      <div className="flex items-center gap-3">
        <ClientAvatar name={client.name} />
        <div className="min-w-0">
          <Link
            to={buildPath.clientDetails(client.id)}
            className="block max-w-48 truncate font-medium hover:underline focus-visible:underline focus-visible:outline-none"
          >
            {client.name}
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {CLIENT_TYPE_LABEL[client.type]}
            {getClientStatus(client) === 'archived' && <ClientStatusBadge status="archived" />}
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 'primaryContactName',
    accessorKey: 'primaryContactName',
    header: 'Contact',
    cell: ({ row }) =>
      row.original.primaryContactName ? (
        <span className="block max-w-32 truncate" title={row.original.primaryContactName}>
          {row.original.primaryContactName}
        </span>
      ) : (
        <Muted />
      ),
  },
  {
    id: 'email',
    accessorKey: 'email',
    header: 'Email',
    cell: ({ row }) =>
      row.original.email ? (
        <a
          href={`mailto:${row.original.email}`}
          title={row.original.email}
          className="block max-w-40 truncate hover:underline"
        >
          {row.original.email}
        </a>
      ) : (
        <Muted />
      ),
  },
  {
    id: 'source',
    accessorKey: 'source',
    header: 'Source',
    cell: ({ row }) => <ClientSourceBadge source={row.original.source} />,
  },
  {
    id: 'tags',
    accessorKey: 'tags',
    header: 'Tags',
    cell: ({ row }) => {
      const { tags } = row.original
      if (tags.length === 0) return <Muted />
      const hidden = tags.length - MAX_VISIBLE_TAGS
      return (
        <div className="flex gap-1" title={tags.join(', ')}>
          {tags.slice(0, MAX_VISIBLE_TAGS).map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
          {hidden > 0 && <Badge variant="secondary">+{hidden}</Badge>}
        </div>
      )
    },
  },
  {
    id: 'openDealsCents',
    accessorKey: 'openDealsCents',
    header: 'Open deals',
    cell: ({ row }) => (
      <Money cents={row.original.openDealsCents} currency={row.original.currency} />
    ),
  },
  {
    id: 'unpaidCents',
    accessorKey: 'unpaidCents',
    header: 'Unpaid',
    cell: ({ row }) => <Money cents={row.original.unpaidCents} currency={row.original.currency} />,
  },
  {
    id: 'createdAt',
    accessorKey: 'createdAt',
    header: 'Created',
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
]
