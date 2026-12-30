insert into public.faqs (airline_id, question, answer, keywords, source_url, verified_on)
select airline.id,
       '보조배터리를 기내에 몇 개까지 가져갈 수 있나요?',
       concat_ws(' ', rule.summary, rule.details),
       array['보조배터리', '배터리', '기내', '반입', '개수', 'Wh', 'mAh', '전압'],
       rule.source_url,
       rule.verified_on
from public.airlines airline
join public.baggage_rules rule on rule.airline_id = airline.id
where airline.is_active
  and rule.category = 'restricted'
  and rule.title = '보조배터리 기내 반입'
on conflict (airline_id, question) do update set
  answer = excluded.answer,
  keywords = excluded.keywords,
  source_url = excluded.source_url,
  verified_on = excluded.verified_on;

insert into public.faqs (airline_id, question, answer, keywords, source_url, verified_on)
select airline.id,
       '보조배터리를 위탁 수하물로 부칠 수 있나요?',
       concat_ws(' ', rule.summary, rule.details),
       array['보조배터리', '배터리', '위탁', '부치다', '맡기다', '기내 보관', '단자', '충전'],
       rule.source_url,
       rule.verified_on
from public.airlines airline
join public.baggage_rules rule on rule.airline_id = airline.id
where airline.is_active
  and rule.category = 'restricted'
  and rule.title = '보조배터리 위탁·기내 보관'
on conflict (airline_id, question) do update set
  answer = excluded.answer,
  keywords = excluded.keywords,
  source_url = excluded.source_url,
  verified_on = excluded.verified_on;
