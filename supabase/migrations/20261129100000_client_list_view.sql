-- Client list (CLI-3): one row per client with the values the list table shows,
-- searches and sorts by. Aggregates live here because PostgREST cannot sort by
-- an embedded aggregate or OR-filter across a related table.
--
-- security_invoker: the view runs with the caller's rights, so the RLS policies
-- of clients, client_contacts, deals, invoices and workspaces apply as usual.

create view public.client_list
with (security_invoker = true)
as
select
  c.id,
  c.workspace_id,
  c.name,
  c.type,
  c.email,
  c.phone,
  c.source,
  c.tags,
  c.archived_at,
  c.created_at,
  w.currency,
  pc.name as primary_contact_name,
  -- All contact names, for search only (CLI-3: search by contact name).
  coalesce(cn.names, '') as contact_names,
  coalesce(d.open_deals_cents, 0)::bigint as open_deals_cents,
  coalesce(i.unpaid_cents, 0)::bigint as unpaid_cents
from public.clients c
join public.workspaces w on w.id = c.workspace_id
left join lateral (
  select cc.name
  from public.client_contacts cc
  where cc.client_id = c.id and cc.is_primary
  limit 1
) pc on true
left join lateral (
  select string_agg(cc.name, ' ') as names
  from public.client_contacts cc
  where cc.client_id = c.id
) cn on true
-- Open deals: not won or lost, not archived.
left join lateral (
  select sum(dl.amount_cents) as open_deals_cents
  from public.deals dl
  where dl.workspace_id = c.workspace_id
    and dl.client_id = c.id
    and dl.stage not in ('won', 'lost')
    and dl.archived_at is null
) d on true
-- Unpaid: remaining balance of sent and partially paid invoices. Amounts are
-- never converted, so only invoices in the current workspace currency count.
left join lateral (
  select sum(inv.total_cents - inv.paid_cents) as unpaid_cents
  from public.invoices inv
  where inv.workspace_id = c.workspace_id
    and inv.client_id = c.id
    and inv.status in ('sent', 'partially_paid')
    and inv.currency = w.currency
) i on true;

revoke all on public.client_list from public, anon, authenticated;
grant select on public.client_list to authenticated;
