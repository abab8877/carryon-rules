WITH battery_rules(code, title, summary, details, source_url, source_label) AS (
  VALUES
    ('KE', '보조배터리 기내 반입', '1인 최대 2개 · 개당 160Wh 이하 · 100Wh 초과~160Wh는 항공사 승인 필요', '2026년 4월 20일 시행 기준입니다. 160Wh 초과는 운송 불가입니다. Wh = mAh × V ÷ 1,000이며, mAh만 있으면 전압을 추정하지 말고 라벨의 Wh 또는 V를 확인하세요. 항공사·노선별 추가 조건이 적용될 수 있습니다.', 'https://www.korea.kr/news/policyNewsView.do?newsId=148962298', '국토교통부 보조배터리 기준'),
    ('KE', '보조배터리 위탁·기내 보관', '위탁 불가 · 기내 사용·충전·선반 보관 금지 · 단락 방지 후 직접 소지', '보조배터리는 위탁 수하물로 부칠 수 없습니다. 단자를 보호하고 몸에 직접 소지하거나 좌석 앞 주머니에 보관하세요. 기내 선반 보관과 기내 사용·충전은 금지됩니다.', 'https://airinfo.airport.kr/ap_ko/905/subview.do', '인천국제공항 제한물품 안내'),
    ('7C', '보조배터리 기내 반입', '1인 최대 2개 · 개당 160Wh 이하 · 100Wh 초과~160Wh는 항공사 승인 필요', '2026년 4월 20일 시행 기준입니다. 160Wh 초과는 운송 불가입니다. Wh = mAh × V ÷ 1,000이며, mAh만 있으면 전압을 추정하지 말고 라벨의 Wh 또는 V를 확인하세요. 항공사·노선별 추가 조건이 적용될 수 있습니다.', 'https://www.jejuair.net/ko/customerServiceCenter/noticeDetail.do?billboardNo=0000000704', '제주항공 보조배터리 기준'),
    ('7C', '보조배터리 위탁·기내 보관', '위탁 불가 · 기내 사용·충전·선반 보관 금지 · 단락 방지 후 직접 소지', '보조배터리는 위탁 수하물로 부칠 수 없습니다. 단자를 보호하고 몸에 직접 소지하거나 좌석 앞 주머니에 보관하세요. 기내 선반 보관과 기내 사용·충전은 금지됩니다.', 'https://www.jejuair.net/ko/linkService/boardingProcessGuide/transportLimitation.do', '제주항공 운송 제한 품목'),
    ('LJ', '보조배터리 기내 반입', '1인 최대 2개 · 개당 160Wh 이하 · 100Wh 초과~160Wh는 항공사 승인 필요', '2026년 4월 20일 시행 기준입니다. 160Wh 초과는 운송 불가입니다. Wh = mAh × V ÷ 1,000이며, mAh만 있으면 전압을 추정하지 말고 라벨의 Wh 또는 V를 확인하세요. 항공사·노선별 추가 조건이 적용될 수 있습니다.', 'https://agent.jinair.com/announce/getDetail?seq=1145', '진에어 보조배터리 반입 절차'),
    ('LJ', '보조배터리 위탁·기내 보관', '위탁 불가 · 기내 사용·충전·선반 보관 금지 · 단락 방지 후 직접 소지', '보조배터리는 위탁 수하물로 부칠 수 없습니다. 단자를 보호하고 몸에 직접 소지하거나 좌석 앞 주머니에 보관하세요. 기내 선반 보관과 기내 사용·충전은 금지됩니다.', 'https://www.jinair.com/ready/battery', '진에어 배터리 안내'),
    ('BX', '보조배터리 기내 반입', '1인 최대 2개 · 개당 160Wh 이하 · 100Wh 초과~160Wh는 항공사 승인 필요', '2026년 4월 20일 시행 기준입니다. 160Wh 초과는 운송 불가입니다. Wh = mAh × V ÷ 1,000이며, mAh만 있으면 전압을 추정하지 말고 라벨의 Wh 또는 V를 확인하세요. 항공사·노선별 추가 조건이 적용될 수 있습니다.', 'https://www.airbusan.com/content/common/service/baggage/restriction', '에어부산 운송제한 물품'),
    ('BX', '보조배터리 위탁·기내 보관', '위탁 불가 · 기내 사용·충전·선반 보관 금지 · 단락 방지 후 직접 소지', '보조배터리는 위탁 수하물로 부칠 수 없습니다. 단자를 보호하고 몸에 직접 소지하거나 좌석 앞 주머니에 보관하세요. 기내 선반 보관과 기내 사용·충전은 금지됩니다.', 'https://www.airbusan.com/content/common/service/baggage/restriction', '에어부산 운송제한 물품'),
    ('RS', '보조배터리 기내 반입', '1인 최대 2개 · 개당 160Wh 이하 · 100Wh 초과~160Wh는 항공사 승인 필요', '2026년 4월 20일 시행 기준입니다. 160Wh 초과는 운송 불가입니다. Wh = mAh × V ÷ 1,000이며, mAh만 있으면 전압을 추정하지 말고 라벨의 Wh 또는 V를 확인하세요. 항공사·노선별 추가 조건이 적용될 수 있습니다.', 'https://flyairseoul.com/CM/ko/noticeContent.do?pageNo=1&seq=10687', '에어서울 보조배터리 기준'),
    ('RS', '보조배터리 위탁·기내 보관', '위탁 불가 · 기내 사용·충전·선반 보관 금지 · 단락 방지 후 직접 소지', '보조배터리는 위탁 수하물로 부칠 수 없습니다. 단자를 보호하고 몸에 직접 소지하거나 좌석 앞 주머니에 보관하세요. 기내 선반 보관과 기내 사용·충전은 금지됩니다.', 'https://flyairseoul.com/CM/ko/noticeContent.do?pageNo=1&seq=10687', '에어서울 보조배터리 기준'),
    ('ZE', '보조배터리 기내 반입', '1인 최대 2개 · 개당 160Wh 이하 · 100Wh 초과~160Wh는 항공사 승인 필요', '2026년 4월 20일 시행 기준입니다. 160Wh 초과는 운송 불가입니다. Wh = mAh × V ÷ 1,000이며, mAh만 있으면 전압을 추정하지 말고 라벨의 Wh 또는 V를 확인하세요. 항공사·노선별 추가 조건이 적용될 수 있습니다.', 'https://zeimage.eastarjet.com/newstar/images/In-flight_Carry-on_Guide_kr_20260417.pdf', '이스타항공 보조배터리 안내'),
    ('ZE', '보조배터리 위탁·기내 보관', '위탁 불가 · 기내 사용·충전·선반 보관 금지 · 단락 방지 후 직접 소지', '보조배터리는 위탁 수하물로 부칠 수 없습니다. 단자를 보호하고 몸에 직접 소지하거나 좌석 앞 주머니에 보관하세요. 기내 선반 보관과 기내 사용·충전은 금지됩니다.', 'https://zeimage.eastarjet.com/newstar/images/In-flight_Carry-on_Guide_kr_20260417.pdf', '이스타항공 보조배터리 안내')
)
INSERT INTO public.baggage_rules (
  airline_id, category, title, summary, details, source_url, source_label, verified_on
)
SELECT
  a.id, 'restricted', r.title, r.summary, r.details, r.source_url, r.source_label, DATE '2026-12-28'
FROM battery_rules r
JOIN public.airlines a ON a.code = r.code
WHERE NOT EXISTS (
  SELECT 1
  FROM public.baggage_rules existing
  WHERE existing.airline_id = a.id
    AND existing.category = 'restricted'
    AND existing.title = r.title
);
