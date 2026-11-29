-- Client list view (CLI-3): aggregates and workspace isolation through RLS.
begin;

create extension if not exists pgtap with schema extensions;

select plan(8);

insert into auth.users (id, email, aud, role) values
  ('cccccccc-0000-0000-0000-000000000001', 'list-a@test.local', 'authenticated', 'authenticated'),
  ('cccccccc-0000-0000-0000-000000000002', 'list-b@test.local', 'authenticated', 'authenticated');

create temp table ctx as
  select workspace_id as ws from public.workspace_members
  where user_id = 'cccccccc-0000-0000-0000-000000000001';
grant select on ctx to authenticated;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"cccccccc-0000-0000-0000-000000000001","role":"authenticated"}', true);

update public.workspaces set currency = 'USD';

insert into public.clients (id, workspace_id, name, email)
select '51111111-0000-0000-0000-000000000001', ws, 'Acme', 'hi@acme.test' from ctx;
insert into public.clients (id, workspace_id, name)
select '51111111-0000-0000-0000-000000000002', ws, 'Empty' from ctx;

insert into public.client_contacts (workspace_id, client_id, name, is_primary)
select ws, '51111111-0000-0000-0000-000000000001'::uuid, 'Jane Primary', true from ctx
union all
select ws, '51111111-0000-0000-0000-000000000001', 'Bob Secondary', false from ctx;

-- Deals: two open (counted), one won, one archived (not counted).
insert into public.deals (workspace_id, client_id, name, amount_cents, stage, closed_at, archived_at)
select ws, '51111111-0000-0000-0000-000000000001'::uuid, 'Open 1', 1000, 'lead'::public.deal_stage,
       null::timestamptz, null::timestamptz from ctx
union all
select ws, '51111111-0000-0000-0000-000000000001', 'Open 2', 2500, 'negotiation', null, null from ctx
union all
select ws, '51111111-0000-0000-0000-000000000001', 'Won', 9000, 'won', now(), null from ctx
union all
select ws, '51111111-0000-0000-0000-000000000001', 'Archived', 7000, 'lead', null, now() from ctx;

-- Invoices: a draft (not counted) and a sent one with a partial payment.
insert into public.invoices (id, workspace_id, client_id, issue_date, due_date)
select '52222222-0000-0000-0000-000000000001'::uuid, ws, '51111111-0000-0000-0000-000000000001'::uuid,
       '2026-11-01'::date, '2026-11-15'::date from ctx
union all
select '52222222-0000-0000-0000-000000000002', ws, '51111111-0000-0000-0000-000000000001',
       '2026-11-01', '2026-11-15' from ctx;

insert into public.invoice_items (workspace_id, invoice_id, description, quantity, unit_price_cents)
select ws, '52222222-0000-0000-0000-000000000001'::uuid, 'Draft work', 1, 4000 from ctx
union all
select ws, '52222222-0000-0000-0000-000000000002', 'Sent work', 1, 10000 from ctx;

update public.invoices set status = 'sent' where id = '52222222-0000-0000-0000-000000000002';
insert into public.payments (workspace_id, invoice_id, amount_cents, paid_on)
select ws, '52222222-0000-0000-0000-000000000002', 3000, '2026-11-10' from ctx;

select is((select primary_contact_name from public.client_list
           where id = '51111111-0000-0000-0000-000000000001'),
  'Jane Primary', 'the primary contact name is shown');

select ok((select contact_names ilike '%secondary%' from public.client_list
           where id = '51111111-0000-0000-0000-000000000001'),
  'contact_names holds every contact name for search');

select is((select open_deals_cents from public.client_list
           where id = '51111111-0000-0000-0000-000000000001'),
  3500::bigint, 'open deal total excludes won, lost and archived deals');

select is((select unpaid_cents from public.client_list
           where id = '51111111-0000-0000-0000-000000000001'),
  7000::bigint, 'unpaid total is the balance of sent invoices, drafts excluded');

select is((select row(open_deals_cents, unpaid_cents, contact_names, primary_contact_name)::text
           from public.client_list where id = '51111111-0000-0000-0000-000000000002'),
  '(0,0,"",)', 'a client without related rows has zero totals');

select is((select currency::text from public.client_list
           where id = '51111111-0000-0000-0000-000000000001'),
  'USD', 'the workspace currency is exposed for formatting');

-- Another user sees nothing of this workspace.
select set_config('request.jwt.claims',
  '{"sub":"cccccccc-0000-0000-0000-000000000002","role":"authenticated"}', true);

select is((select count(*)::int from public.client_list
           where workspace_id = (select ws from ctx)),
  0, 'another workspace member cannot read the list');

reset role;
set local role anon;
select throws_ok('select 1 from public.client_list', '42501', null,
  'anon has no access to the view');

select * from finish();
rollback;
