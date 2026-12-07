-- Eiendomly CRM, part 3: sharper lead scoring (photos, portfolio size),
-- inbound orders from the website, sample before/after images, B2C
-- marketing drafts and a revenue goal. Additive only; same RLS rules.
--
-- Nothing here sends anything. Sending still needs OUTREACH_SENDING_ENABLED.

-- ---------------------------------------------------------------------------
-- Lead scoring details (filled by the AI analysis, never invented: null when
-- the website does not say)
-- ---------------------------------------------------------------------------

alter table public.companies
  add column purchase_likelihood integer check (purchase_likelihood between 0 and 100),
  add column improvement_potential integer check (improvement_potential between 0 and 100),
  add column photo_quality integer check (photo_quality between 0 and 100),
  add column photo_issues text[] not null default '{}',
  add column units_estimate integer check (units_estimate >= 0),
  add column units_evidence text,
  add column services_offered text[] not null default '{}',
  add column contact_channel text check (contact_channel in ('email', 'contact_form', 'phone', 'none'));
create index companies_units_idx on public.companies (units_estimate);

-- Focus discovery on customers who can order again and again.
alter table public.crm_settings
  alter column discovery_segments set default array['airbnb_manager', 'professional_landlord', 'hotel', 'real_estate_agent'];
update public.crm_settings
  set discovery_segments = array['airbnb_manager', 'professional_landlord', 'hotel', 'real_estate_agent']
  where discovery_segments = array[
    'real_estate_agent', 'airbnb_manager', 'professional_landlord', 'hotel', 'photographer', 'stylist', 'developer'
  ];

alter table public.crm_settings
  add column monthly_revenue_goal_nok numeric(12, 2) not null default 100000 check (monthly_revenue_goal_nok >= 0),
  add column average_order_estimate_nok numeric(12, 2) not null default 2500 check (average_order_estimate_nok >= 0);

-- New activity type for requests that come in through the website form.
alter table public.activities drop constraint activities_type_check;
alter table public.activities add constraint activities_type_check check (type in (
  'note', 'email_sent', 'reply', 'call', 'meeting', 'status_change',
  'opt_out', 'sale', 'ai_analysis', 'import', 'follow_up', 'bounce', 'inbound'
));

-- ---------------------------------------------------------------------------
-- Inbound requests: orders and free-sample requests from eiendomly.no
-- (Netlify Forms -> signed webhook -> /api/crm/forms)
-- ---------------------------------------------------------------------------

create table public.inbound_requests (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  kind text not null check (kind in ('order', 'sample', 'question')),
  status text not null default 'new' check (status in ('new', 'in_progress', 'done', 'spam')),
  company_id uuid references public.companies (id) on delete set null,
  deal_id uuid references public.deals (id) on delete set null,
  name text,
  email text,
  customer_type text,
  service text,
  photos_link text,
  message text,
  marketing_consent boolean not null default false,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  language text,
  received_at timestamptz not null default now(),
  handled_at timestamptz
);
create index inbound_requests_status_idx on public.inbound_requests (status, received_at desc);

-- ---------------------------------------------------------------------------
-- Sample before/after images. Only made from a photo the company sent us or
-- gave written permission to use. Files live in the private storage bucket
-- «samples»; the database keeps paths, permission and approval.
-- ---------------------------------------------------------------------------

create table public.sample_images (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies (id) on delete cascade,
  inbound_request_id uuid references public.inbound_requests (id) on delete set null,
  permission_basis text not null check (permission_basis in ('customer_upload', 'written_permission')),
  permission_note text not null check (length(permission_note) >= 5),
  original_path text not null,
  edited_path text,
  composite_path text,
  service text not null default 'photo_boost',
  status text not null default 'draft' check (status in ('draft', 'ready', 'approved', 'rejected', 'sent')),
  notes text,
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index sample_images_status_idx on public.sample_images (status, created_at desc);

alter table public.outreach_messages
  add column sample_image_id uuid references public.sample_images (id) on delete set null;

-- ---------------------------------------------------------------------------
-- B2C marketing drafts (Facebook, Instagram, Meta Ads). Drafts only: nothing
-- is published or paid for from the CRM.
-- ---------------------------------------------------------------------------

create table public.marketing_drafts (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('facebook_post', 'instagram_post', 'meta_ad', 'before_after_ad', 'google_ad')),
  goal text,
  audience text,
  headline text,
  body text not null,
  call_to_action text,
  details jsonb not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'approved', 'rejected', 'published')),
  prompt_version text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index marketing_drafts_status_idx on public.marketing_drafts (status, created_at desc);

-- ---------------------------------------------------------------------------
-- RLS (same pattern as part 1 and 2)
-- ---------------------------------------------------------------------------

alter table public.inbound_requests enable row level security;
alter table public.sample_images enable row level security;
alter table public.marketing_drafts enable row level security;

do $$
declare t text;
begin
  foreach t in array array['inbound_requests', 'sample_images', 'marketing_drafts'] loop
    execute format('create policy %I on public.%I for select to authenticated using (public.is_staff())', t || '_staff_read', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.is_admin())', t || '_admin_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t || '_admin_update', t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.is_admin())', t || '_admin_delete', t);
  end loop;
end;
$$;

revoke all on all tables in schema public from anon;

-- Private storage bucket for sample images (Supabase only; skipped elsewhere).
-- No storage policies: only the server (service role) reads and writes it,
-- after checking the admin session, and hands out short-lived signed URLs.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage')
     and exists (select 1 from pg_tables where schemaname = 'storage' and tablename = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('samples', 'samples', false, 15728640, array['image/jpeg', 'image/png', 'image/webp'])
    on conflict (id) do nothing;
  end if;
end;
$$;
