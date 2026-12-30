alter table public.ai_judgments
  add column product_category text not null default 'other';

alter table public.ai_judgments
  add constraint ai_judgments_product_category_check
  check (product_category in (
    'power_bank',
    'battery_electronics',
    'liquid',
    'spray',
    'medicine',
    'food',
    'sharp_sport_tool',
    'other'
  ));

update public.airlines set sort_order = 5 where code = 'BX';
update public.airlines set sort_order = 6 where code = 'RS';
update public.airlines set sort_order = 7 where code = 'ZE';

insert into public.airlines (
  code, name_ko, name_en, baggage_url, support_url, faq_url, sort_order, is_active
)
values (
  'TW',
  '티웨이항공',
  'Tway Air',
  'https://www.twayairline.com/app/serviceInfo/contents/1148.html',
  'https://www.twayairline.com/app/customerCenter.html',
  'https://www.twayairline.com/app/customerCenter/faq.html',
  4,
  true
)
on conflict (code) do update set
  name_ko = excluded.name_ko,
  name_en = excluded.name_en,
  baggage_url = excluded.baggage_url,
  support_url = excluded.support_url,
  faq_url = excluded.faq_url,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

with rule_rows (category, title, summary, details, source_url, source_label) as (
  values
    (
      'carry_on',
      '기내 휴대 수하물',
      '일반·스마트·이벤트 운임: 휴대용 가방 1개 + 개인 소지품 1개 · 총 10kg 이내',
      '휴대용 가방은 세 변 합 115cm 이내(최대 40×20×55cm), 개인 소지품은 40×30×15cm 이내입니다. 비즈니스 운임은 별도 기준이 적용됩니다.',
      'https://www.twayairline.com/app/serviceInfo/contents/1148.html',
      '티웨이항공 무료·위탁 수하물 안내'
    ),
    (
      'checked',
      '무료 위탁 수하물',
      '국내·국제 노선과 운임에 따라 무료 허용량이 달라집니다. e-티켓 기준을 확인하세요.',
      '위탁 수하물은 세 변 합 203cm 이내, 1개당 32kg 이하입니다. 노선별 예외와 무료 허용량은 예약한 운임에 따라 다릅니다.',
      'https://www.twayairline.com/app/serviceInfo/contents/1148.html',
      '티웨이항공 무료·위탁 수하물 안내'
    ),
    (
      'restricted',
      '운송 제한 물품',
      '위험물·날카로운 물품·액체류는 물품 종류와 국내선·국제선 기준에 따라 제한됩니다.',
      '국제선 액체류는 개별 용기 100ml 이하, 총 1L 이하 기준이 적용됩니다. 예외 품목과 위탁 가능 여부를 공식 안내에서 확인하세요.',
      'https://www.twayairline.com/app/serviceInfo/contents/1150.html',
      '티웨이항공 운송 제한 물품'
    ),
    (
      'restricted',
      '보조배터리 기내 반입',
      '1인 최대 2개 · 개당 160Wh 이하 · 100Wh 초과~160Wh는 항공사 사전 승인이 필요합니다.',
      '2026년 4월 20일부터 적용되는 국내 기준입니다. Wh = mAh × 배터리 정격 전압(V) ÷ 1,000입니다. 배터리의 용량과 전압이 라벨에 모두 있어야 계산할 수 있습니다.',
      'https://www.korea.kr/news/policyNewsView.do?newsId=148962298',
      '대한민국 정책브리핑 보조배터리 반입 기준'
    ),
    (
      'restricted',
      '보조배터리 위탁·기내 보관',
      '위탁 불가 · 기내 사용·충전·선반 보관 금지 · 단락 방지 후 직접 소지',
      '티웨이항공은 보조배터리를 직접 소지하고 단자를 절연 또는 개별 포장하도록 안내합니다. 과열되면 승무원에게 알리세요.',
      'https://www.twayairline.com/app/serviceInfo/contents/1150.html',
      '티웨이항공 운송 제한 물품'
    )
)
insert into public.baggage_rules (
  airline_id, category, title, summary, details, source_url, source_label, verified_on
)
select airline.id, rule_rows.category, rule_rows.title, rule_rows.summary, rule_rows.details,
       rule_rows.source_url, rule_rows.source_label, date '2026-12-28'
from rule_rows
join public.airlines airline on airline.code = 'TW'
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
       date '2026-12-28'
from public.airlines airline
join public.baggage_rules rule on rule.airline_id = airline.id
where airline.code = 'TW' and rule.category = 'carry_on' and rule.title = '기내 휴대 수하물'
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
       date '2026-12-28'
from public.airlines airline
join public.baggage_rules rule on rule.airline_id = airline.id
where airline.code = 'TW' and rule.category = 'checked' and rule.title = '무료 위탁 수하물'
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
       date '2026-12-28'
from public.airlines airline
join public.baggage_rules rule on rule.airline_id = airline.id
where airline.code = 'TW' and rule.category = 'restricted' and rule.title = '보조배터리 기내 반입'
on conflict (airline_id, question) do update set
  answer = excluded.answer,
  keywords = excluded.keywords,
  source_url = excluded.source_url,
  verified_on = excluded.verified_on;
