create table if not exists public.airlines (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name_ko text not null,
  name_en text not null,
  baggage_url text not null,
  support_url text not null,
  faq_url text not null,
  status_note text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.baggage_rules (
  id uuid primary key default gen_random_uuid(),
  airline_id uuid not null references public.airlines(id) on delete cascade,
  category text not null check (category in ('carry_on', 'checked', 'restricted')),
  title text not null,
  summary text not null,
  details text not null default '',
  source_url text not null,
  source_label text not null,
  verified_on date not null default current_date,
  created_at timestamptz not null default now(),
  unique (airline_id, category, title)
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  airline_id uuid not null references public.airlines(id) on delete cascade,
  question text not null,
  answer text not null,
  keywords text[] not null default '{}',
  source_url text not null,
  verified_on date not null default current_date,
  created_at timestamptz not null default now(),
  unique (airline_id, question)
);

create table if not exists public.ai_judgments (
  id uuid primary key default gen_random_uuid(),
  airline_id uuid not null references public.airlines(id) on delete restrict,
  search_method text not null check (search_method in ('text', 'photo')),
  query_text text,
  product_name text,
  product_specs_found boolean not null default false,
  cabin_result text not null check (cabin_result in ('allowed', 'prohibited', 'unknown')),
  checked_result text not null check (checked_result in ('allowed', 'prohibited', 'unknown')),
  cabin_reason text not null,
  checked_reason text not null,
  rule_summaries jsonb not null,
  product_sources jsonb not null default '[]'::jsonb,
  needs_measurement boolean not null default false,
  created_at timestamptz not null default now(),
  constraint ai_judgments_two_rule_summaries check (
    case
      when jsonb_typeof(rule_summaries) = 'array' then jsonb_array_length(rule_summaries) = 2
      else false
    end
  ),
  constraint ai_judgments_product_sources_array check (jsonb_typeof(product_sources) = 'array')
);

create index if not exists baggage_rules_airline_category_idx
  on public.baggage_rules (airline_id, category);
create index if not exists faqs_airline_idx on public.faqs (airline_id);
create index if not exists ai_judgments_airline_created_idx
  on public.ai_judgments (airline_id, created_at desc);

alter table public.airlines enable row level security;
alter table public.baggage_rules enable row level security;
alter table public.faqs enable row level security;
alter table public.ai_judgments enable row level security;

revoke all on table public.airlines, public.baggage_rules, public.faqs from anon, authenticated;
grant select on table public.airlines, public.baggage_rules, public.faqs to anon, authenticated;
revoke all on table public.ai_judgments from anon, authenticated;
grant all on table public.ai_judgments to service_role;

create policy "Public can read airlines"
  on public.airlines for select to anon, authenticated using (true);
create policy "Public can read baggage rules"
  on public.baggage_rules for select to anon, authenticated using (true);
create policy "Public can read airline FAQs"
  on public.faqs for select to anon, authenticated using (true);

insert into public.airlines (code, name_ko, name_en, baggage_url, support_url, faq_url, sort_order)
values
  ('KE', '대한항공', 'Korean Air', 'https://www.koreanair.com/contents/plan-your-travel/baggage/carry-on-baggage?hl=ko', 'https://www.koreanair.com/contents/footer/customer-support/service-center?hl=ko', 'https://www.koreanair.com/contents/footer/customer-support/service-center?hl=ko', 1),
  ('7C', '제주항공', 'Jeju Air', 'https://www.jejuair.net/ko/linkService/boardingProcessGuide/cabinBaggage.do', 'https://www.jejuair.net/ko/linkService/help/main.do', 'https://www.jejuair.net/ko/customerService/csCenter/faqList.do', 2),
  ('LJ', '진에어', 'Jin Air', 'https://www.jinair.com/ready/baggage', 'https://www.jinair.com', 'https://www.jinair.com', 3),
  ('BX', '에어부산', 'Air Busan', 'https://en.airbusan.com/content/common/service/baggage/free', 'https://en.airbusan.com/content/common/customercenter/faq', 'https://en.airbusan.com/content/common/customercenter/faq', 4),
  ('RS', '에어서울', 'Air Seoul', 'https://flyairseoul.com/CW/ko/destinations.do', 'https://flyairseoul.com', 'https://flyairseoul.com', 5),
  ('ZE', '이스타항공', 'Eastar Jet', 'https://main.eastarjet.com/pdf/domestic_conditions_of_carriage_ko.pdf', 'https://www.eastarjet.com', 'https://www.eastarjet.com', 6)
on conflict (code) do update set
  name_ko = excluded.name_ko,
  name_en = excluded.name_en,
  baggage_url = excluded.baggage_url,
  support_url = excluded.support_url,
  faq_url = excluded.faq_url,
  sort_order = excluded.sort_order,
  is_active = true;

insert into public.baggage_rules
  (airline_id, category, title, summary, details, source_url, source_label, verified_on)
select
  airline.id,
  seed.category,
  seed.title,
  seed.summary,
  seed.details,
  seed.source_url,
  seed.source_label,
  date '2026-12-23'
from (values
  ('KE', 'carry_on', '기내 휴대 수하물', '일반석 기준 1개 · 총 10kg 이내 · 세 변 합 115cm 이내', '개인 소지품 허용량과 일부 노선의 적용 기준은 다를 수 있습니다. 2026년 12월 17일부터 일부 노선에 별도 기준이 적용되므로 여정별 안내를 확인하세요.', 'https://www.koreanair.com/contents/plan-your-travel/baggage/carry-on-baggage?hl=ko', '대한항공 기내 수하물'),
  ('KE', 'checked', '무료 위탁 수하물', '국내선 일반석 20kg 이하 · 국제선은 운임·노선별 상이', '국제선 일반석은 일부 운임에서 23kg 1개 기준이 적용되며, 미주 구간·좌석 등급·공동운항 여부에 따라 달라집니다. 최종 허용량은 e-티켓에서 확인하세요.', 'https://www.koreanair.com/contents/plan-your-travel/baggage/checked-baggage/free-baggage?hl=ko', '대한항공 무료 수하물'),
  ('KE', 'checked', '위탁 수하물 크기', '세 변의 합 158cm 이내 (손잡이·바퀴 포함)', '단일 수하물의 중량과 노선별 최대 허용량은 별도 제한이 있을 수 있습니다.', 'https://www.koreanair.com/contents/plan-your-travel/baggage/checked-baggage/free-baggage?hl=ko', '대한항공 무료 수하물'),
  ('KE', 'restricted', '제한 품목 확인', '배터리·액체류·위험물은 공식 제한 품목 안내를 확인하세요.', '기내·위탁 허용 여부는 제품 종류와 용량, 출발지 보안 기준에 따라 달라질 수 있습니다.', 'https://www.koreanair.com/contents/plan-your-travel/baggage/restricted-item?hl=ko', '대한항공 제한 품목'),

  ('7C', 'carry_on', '기내 휴대 수하물', '휴대 수하물 1개 + 개인 소지품 1개 · 합산 10kg 이내', '휴대 수하물은 세 변 합 115cm 이내(최대 40×20×55cm), 개인 소지품은 40×30×15cm 이내입니다.', 'https://www.jejuair.net/ko/linkService/boardingProcessGuide/cabinBaggage.do', '제주항공 기내 수하물'),
  ('7C', 'checked', '무료 위탁 수하물', 'Basic 무료 없음 · Standard 15kg · Biz Lite 30kg (일반 국제선 기준)', '국내선·국제선 운임과 괌·사이판 구간에 따라 허용량과 개수 기준이 달라집니다. 예약 내역의 운임 옵션을 확인하세요.', 'https://www.jejuair.net/en/prepare/fare/internationalBenefit.do', '제주항공 국제선 운임 안내'),
  ('7C', 'checked', '위탁 수하물 크기', '일반 위탁 수하물 1개당 세 변 합 158cm 이내 · 32kg 이하', '괌·사이판 구간은 개수별 허용량이 적용될 수 있습니다.', 'https://www.jejuair.net/en/prepare/fare/internationalBenefit.do', '제주항공 국제선 운임 안내'),
  ('7C', 'restricted', '제한 품목 확인', '배터리·액체류·위험물은 품목별 운송 제한을 확인하세요.', '기내·위탁 허용 여부는 제품 종류, 배터리 용량, 출발지 보안 기준에 따라 달라질 수 있습니다.', 'https://www.jejuair.net/en/linkService/boardingProcessGuide/transportLimitation.do', '제주항공 운송 제한 품목'),

  ('LJ', 'carry_on', '기내 휴대 수하물', '1개 · 10kg 이하 · 세 변 합 115cm 이내', '각 변 최대 크기는 40×20×55cm입니다. 좌석 등급이나 운항편에 따라 추가 허용량이 다를 수 있습니다.', 'https://www.jinair.com/ready/baggage', '진에어 수하물 안내'),
  ('LJ', 'checked', '무료 위탁 수하물', '국내선 일반석 15kg · 지니비즈 30kg', '국제선은 운임·노선에 따라 달라지며, 미주·호주 구간에는 개수 기준이 적용될 수 있습니다. e-티켓에서 최종 허용량을 확인하세요.', 'https://files.jinair.com/documents/%EA%B5%AD%EB%82%B4%EC%97%AC%EA%B0%9D%EC%9A%B4%EC%86%A1%EC%95%BD%EA%B4%80.pdf', '진에어 국내 여객 운송 약관'),
  ('LJ', 'checked', '위탁 수하물 크기', '노선·운임별 기준을 확인하세요. 일반 수하물은 e-티켓 기준이 우선입니다.', '운항 노선에 따라 허용 무게와 개수, 최대 규격이 달라집니다.', 'https://www.jinair.com/ready/baggage', '진에어 수하물 안내'),
  ('LJ', 'restricted', '배터리·제한 품목', '보조배터리·무선 발열 제품 등은 최신 제한 안내를 확인하세요.', '배터리 용량과 분리 가능 여부에 따라 운송 조건이 달라질 수 있습니다.', 'https://www.jinair.com/ready/battery', '진에어 배터리 안내'),

  ('BX', 'carry_on', '기내 휴대 수하물', '1개 · 10kg 이내 · 세 변 합 115cm 이내', '노트북 가방 또는 작은 핸드백을 추가로 휴대할 수 있는 기준이 별도 안내되어 있습니다.', 'https://en.airbusan.com/content/common/service/baggage/free', '에어부산 무료 수하물'),
  ('BX', 'checked', '무료 위탁 수하물', '국내선·일반 국제선 일부 운임 15kg · 특가 운임은 미제공일 수 있음', '운임 종류와 미주 노선에 따라 허용량이 다릅니다. 예약 확인서와 항공권의 기준을 확인하세요.', 'https://en.airbusan.com/content/common/service/baggage/free', '에어부산 무료 수하물'),
  ('BX', 'checked', '위탁 수하물 크기', '노선별 크기 제한 적용 · 일반 안내상 최대 203cm, 32kg 초과는 사전 문의', '미주 구간 등은 별도 크기 기준이 적용될 수 있습니다.', 'https://en.airbusan.com/content/common/service/baggage/free', '에어부산 무료 수하물'),
  ('BX', 'restricted', '제한 품목 확인', '위험물·배터리 등은 항공사 제한 품목과 공항 보안 기준을 확인하세요.', '탑승구 보안 검색 결과에 따라 운송이 제한될 수 있습니다.', 'https://en.airbusan.com/content/common/service/baggage/free', '에어부산 무료 수하물'),

  ('RS', 'carry_on', '기내 휴대 수하물', '1개 · 10kg 이하 · 세 변 합 115cm 이내', '기내 탑재 공간과 노선·국가 규정에 따라 제한될 수 있습니다.', 'https://flyairseoul.com/CW/ko/destinations.do', '에어서울 수하물 안내'),
  ('RS', 'checked', '무료 위탁 수하물', '정규·할인 운임은 일반적으로 15kg 이내 · 특가 운임은 무료 허용량이 없을 수 있음', '국내선·국제선과 구매 운임에 따라 다릅니다. 항공권 예약 내역에서 최종 허용량을 확인하세요.', 'https://flyairseoul.com/CW/ko/destinations.do', '에어서울 수하물 안내'),
  ('RS', 'checked', '위탁 수하물 크기', '일반 위탁 수하물 1개당 세 변 합 203cm 이내', '구간·운임별 제한과 초과 요금이 다르므로 예약 내역을 함께 확인하세요.', 'https://flyairseoul.com/CW/ko/destinations.do', '에어서울 수하물 안내'),
  ('RS', 'restricted', '제한 품목 확인', '액체류·배터리·위험물은 출발 공항과 운송 구간의 기준을 확인하세요.', '품목에 따라 기내 반입과 위탁 운송이 각각 제한될 수 있습니다.', 'https://flyairseoul.com/CW/ko/terms01.do', '에어서울 운송 약관'),

  ('ZE', 'carry_on', '기내 휴대 수하물', '1개 · 10kg 이하 · 세 변 합 115cm 이내', '국내선과 국제선 운송 약관에서 세부 변 길이 기준이 다를 수 있습니다.', 'https://main.eastarjet.com/pdf/domestic_conditions_of_carriage_ko.pdf', '이스타항공 국내 여객 운송 약관'),
  ('ZE', 'checked', '무료 위탁 수하물', '국내선 정규·할인 운임 15kg · 이벤트 운임은 미제공일 수 있음', '국제선은 예약 운임과 구간 기준이 다를 수 있습니다. e-티켓의 무료 수하물 표시를 확인하세요.', 'https://main.eastarjet.com/pdf/domestic_conditions_of_carriage_ko.pdf', '이스타항공 국내 여객 운송 약관'),
  ('ZE', 'checked', '위탁 수하물 크기', '일반 안내상 세 변 합 203cm 초과 또는 32kg 초과는 사전 협의가 필요할 수 있음', '초과 크기·무게는 운송이 거절될 수 있으므로 출발 전 항공사에 문의하세요.', 'https://main.eastarjet.com/pdf/international_conditions_of_carriage_ko.pdf', '이스타항공 국제 여객 운송 약관'),
  ('ZE', 'restricted', '제한 품목 확인', '위험물·배터리 등은 최신 항공사 제한 품목 안내를 확인하세요.', '운송 가능 여부는 품목의 종류와 상태, 출발지 보안 규정에 따라 달라질 수 있습니다.', 'https://main.eastarjet.com/pdf/international_conditions_of_carriage_ko.pdf', '이스타항공 국제 여객 운송 약관')
) as seed(code, category, title, summary, details, source_url, source_label)
join public.airlines as airline on airline.code = seed.code
on conflict (airline_id, category, title) do update set
  summary = excluded.summary,
  details = excluded.details,
  source_url = excluded.source_url,
  source_label = excluded.source_label,
  verified_on = excluded.verified_on;

insert into public.faqs (airline_id, question, answer, keywords, source_url, verified_on)
select airline.id,
       '기내 수하물의 크기와 무게는 얼마까지인가요?',
       concat_ws(' ', rule.summary, rule.details),
       array['기내', '휴대', '크기', '무게', '캐리어', '가방'],
       rule.source_url,
       date '2026-12-23'
from public.airlines airline
join public.baggage_rules rule on rule.airline_id = airline.id
where rule.category = 'carry_on' and rule.title = '기내 휴대 수하물'
on conflict (airline_id, question) do update set
  answer = excluded.answer,
  keywords = excluded.keywords,
  source_url = excluded.source_url,
  verified_on = excluded.verified_on;

insert into public.faqs (airline_id, question, answer, keywords, source_url, verified_on)
select airline.id,
       '무료 위탁 수하물은 몇 kg까지 가능한가요?',
       concat_ws(' ', rule.summary, rule.details),
       array['위탁', '무료', '부치는', '무게', 'kg', '수하물'],
       rule.source_url,
       date '2026-12-23'
from public.airlines airline
join public.baggage_rules rule on rule.airline_id = airline.id
where rule.category = 'checked' and rule.title = '무료 위탁 수하물'
on conflict (airline_id, question) do update set
  answer = excluded.answer,
  keywords = excluded.keywords,
  source_url = excluded.source_url,
  verified_on = excluded.verified_on;

insert into public.faqs (airline_id, question, answer, keywords, source_url, verified_on)
select airline.id,
       '보조배터리나 제한 품목은 어디서 확인하나요?',
       concat_ws(' ', rule.summary, rule.details),
       array['보조배터리', '배터리', '액체', '제한', '위험물', '기내 반입'],
       rule.source_url,
       date '2026-12-23'
from public.airlines airline
join public.baggage_rules rule on rule.airline_id = airline.id
where rule.category = 'restricted' and rule.title in ('제한 품목 확인', '배터리·제한 품목')
on conflict (airline_id, question) do update set
  answer = excluded.answer,
  keywords = excluded.keywords,
  source_url = excluded.source_url,
  verified_on = excluded.verified_on;
