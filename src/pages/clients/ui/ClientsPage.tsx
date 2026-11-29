import { ClientsTable } from '@/widgets/clients-table'

import { PageHeader } from '@/shared/ui/page-header'

export function ClientsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Clients" description="All your clients in one place." />
      <ClientsTable />
    </div>
  )
}
