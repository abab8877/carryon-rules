create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  sequence_no integer not null check (sequence_no > 0),
  event_name text not null check (event_name = any (array[
    'page_view',
    'landing_cta',
    'ai_judgment_started',
    'ai_judgment_completed',
    'ai_judgment_failed',
    'airline_selected',
    'category_selected',
    'rule_view',
    'rule_source_click',
    'faq_search',
    'consultation_click',
    'official_faq_click'
  ]::text[])),
  page_path text not null check (page_path = any (array[
    '/',
    '/airlines',
    '/judge',
    '/judge-item',
    '/support',
    '/landing',
    '/presentation',
    '/analytics'
  ]::text[])),
  airline_code text check (airline_code is null or airline_code = any (array['KE', '7C', 'LJ', 'TW', 'BX', 'RS', 'ZE']::text[])),
  product_category text check (product_category is null or product_category = any (array[
    'power_bank',
    'battery_electronics',
    'liquid',
    'spray',
    'medicine',
    'food',
    'sharp_sport_tool',
    'other'
  ]::text[])),
  search_method text check (search_method is null or search_method = any (array['text', 'photo']::text[])),
  outcome text check (outcome is null or outcome = any (array[
    'allowed',
    'prohibited',
    'unknown',
    'found',
    'not_found',
    'error'
  ]::text[])),
  created_at timestamptz not null default now(),
  constraint analytics_events_session_sequence_key unique (session_id, sequence_no)
);

create index if not exists analytics_events_created_at_idx
  on public.analytics_events (created_at desc);

alter table public.analytics_events enable row level security;

revoke all on table public.analytics_events from public, anon, authenticated;
grant insert on table public.analytics_events to anon, authenticated;
grant select, insert on table public.analytics_events to service_role;

create policy "append allowlisted anonymous usage events"
  on public.analytics_events
  for insert
  to anon, authenticated
  with check (
    event_name = any (array[
      'page_view',
      'landing_cta',
      'ai_judgment_started',
      'ai_judgment_completed',
      'ai_judgment_failed',
      'airline_selected',
      'category_selected',
      'rule_view',
      'rule_source_click',
      'faq_search',
      'consultation_click',
      'official_faq_click'
    ]::text[])
    and page_path = any (array[
      '/',
      '/airlines',
      '/judge',
      '/judge-item',
      '/support',
      '/landing',
      '/presentation',
      '/analytics'
    ]::text[])
    and (airline_code is null or airline_code = any (array['KE', '7C', 'LJ', 'TW', 'BX', 'RS', 'ZE']::text[]))
    and (product_category is null or product_category = any (array[
      'power_bank',
      'battery_electronics',
      'liquid',
      'spray',
      'medicine',
      'food',
      'sharp_sport_tool',
      'other'
    ]::text[]))
    and (search_method is null or search_method = any (array['text', 'photo']::text[]))
    and (outcome is null or outcome = any (array[
      'allowed',
      'prohibited',
      'unknown',
      'found',
      'not_found',
      'error'
    ]::text[]))
  );
