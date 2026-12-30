import type { Airline, BaggageRule, Faq } from './types';

export const verifiedOn = '2026-12-23';
const twayVerifiedOn = '2026-12-28';

export const seedAirlines: Airline[] = [
  {
    id: 'ke',
    code: 'KE',
    name_ko: '대한항공',
    name_en: 'Korean Air',
    baggage_url: 'https://www.koreanair.com/contents/plan-your-travel/baggage/carry-on-baggage?hl=ko',
    support_url: 'https://www.koreanair.com/contents/footer/customer-support/service-center?hl=ko',
    faq_url: 'https://www.koreanair.com/contents/footer/customer-support/service-center?hl=ko',
    status_note: null,
    sort_order: 1,
    is_active: true,
  },
  {
    id: '7c',
    code: '7C',
    name_ko: '제주항공',
    name_en: 'Jeju Air',
    baggage_url: 'https://www.jejuair.net/ko/linkService/boardingProcessGuide/cabinBaggage.do',
    support_url: 'https://www.jejuair.net/ko/linkService/help/main.do',
    faq_url: 'https://www.jejuair.net/ko/customerService/csCenter/faqList.do',
    status_note: null,
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'lj',
    code: 'LJ',
    name_ko: '진에어',
    name_en: 'Jin Air',
    baggage_url: 'https://www.jinair.com/ready/baggage',
    support_url: 'https://www.jinair.com',
    faq_url: 'https://www.jinair.com',
    status_note: null,
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'tw',
    code: 'TW',
    name_ko: '티웨이항공',
    name_en: 'Tway Air',
    baggage_url: 'https://www.twayairline.com/app/serviceInfo/contents/1148.html',
    support_url: 'https://www.twayairline.com/app/customerCenter.html',
    faq_url: 'https://www.twayairline.com/app/customerCenter/faq.html',
    status_note: null,
    sort_order: 4,
    is_active: true,
  },
  {
    id: 'bx',
    code: 'BX',
    name_ko: '에어부산',
    name_en: 'Air Busan',
    baggage_url: 'https://en.airbusan.com/content/common/service/baggage/free',
    support_url: 'https://en.airbusan.com/content/common/customercenter/faq',
    faq_url: 'https://en.airbusan.com/content/common/customercenter/faq',
    status_note: null,
    sort_order: 5,
    is_active: true,
  },
  {
    id: 'rs',
    code: 'RS',
    name_ko: '에어서울',
    name_en: 'Air Seoul',
    baggage_url: 'https://flyairseoul.com/CW/ko/destinations.do',
    support_url: 'https://flyairseoul.com',
    faq_url: 'https://flyairseoul.com',
    status_note: null,
    sort_order: 6,
    is_active: true,
  },
  {
    id: 'ze',
    code: 'ZE',
    name_ko: '이스타항공',
    name_en: 'Eastar Jet',
    baggage_url: 'https://main.eastarjet.com/pdf/domestic_conditions_of_carriage_ko.pdf',
    support_url: 'https://www.eastarjet.com',
    faq_url: 'https://www.eastarjet.com',
    status_note: null,
    sort_order: 7,
    is_active: true,
  },
];

const sources = {
  keCarry: seedAirlines[0].baggage_url,
  keChecked: 'https://www.koreanair.com/contents/plan-your-travel/baggage/checked-baggage/free-baggage?hl=ko',
  keRestricted: 'https://www.koreanair.com/contents/plan-your-travel/baggage/restricted-item?hl=ko',
  koreanBatteryPolicy: 'https://www.korea.kr/news/policyNewsView.do?newsId=148962298',
  airportRestricted: 'https://airinfo.airport.kr/ap_ko/905/subview.do',
  jejuCarry: seedAirlines[1].baggage_url,
  jejuChecked: 'https://www.jejuair.net/en/prepare/fare/internationalBenefit.do',
  jejuRestricted: 'https://www.jejuair.net/en/linkService/boardingProcessGuide/transportLimitation.do',
  jejuBattery: 'https://www.jejuair.net/ko/customerServiceCenter/noticeDetail.do?billboardNo=0000000704',
  jinCarry: seedAirlines[2].baggage_url,
  jinChecked: 'https://files.jinair.com/documents/%EA%B5%AD%EB%82%B4%EC%97%AC%EA%B0%9D%EC%9A%B4%EC%86%A1%EC%95%BD%EA%B4%80.pdf',
  jinRestricted: 'https://www.jinair.com/ready/battery',
  jinBattery: 'https://agent.jinair.com/announce/getDetail?seq=1145',
  twayCarry: seedAirlines[3].baggage_url,
  twayRestricted: 'https://www.twayairline.com/app/serviceInfo/contents/1150.html',
  twayBatteryPolicy: 'https://www.korea.kr/news/policyNewsView.do?newsId=148962298',
  airBusan: seedAirlines[4].baggage_url,
  airBusanRestricted: 'https://www.airbusan.com/content/common/service/baggage/restriction',
  airSeoul: seedAirlines[5].baggage_url,
  airSeoulBattery: 'https://flyairseoul.com/CM/ko/noticeContent.do?pageNo=1&seq=10687',
  eastarDomestic: seedAirlines[6].baggage_url,
  eastarInternational: 'https://main.eastarjet.com/pdf/international_conditions_of_carriage_ko.pdf',
  eastarBattery: 'https://zeimage.eastarjet.com/newstar/images/In-flight_Carry-on_Guide_kr_20260417.pdf',
};

function makePowerBankRules(
  airlineId: string,
  sourceUrl: string,
  sourceLabel: string,
  checkedSourceUrl = sources.airportRestricted,
  checkedSourceLabel = '인천국제공항 제한물품 안내',
): BaggageRule[] {
  return [
    {
      id: `${airlineId}-powerbank-cabin`, airline_id: airlineId, category: 'restricted', title: '보조배터리 기내 반입',
      summary: '1인 최대 2개 · 개당 160Wh 이하 · 100Wh 초과~160Wh는 항공사 승인 필요',
      details: '2026년 4월 20일 시행 기준입니다. 160Wh 초과는 운송 불가입니다. Wh = mAh × V ÷ 1,000이며, mAh만 있으면 전압을 추정하지 말고 라벨의 Wh 또는 V를 확인하세요. 항공사·노선별 추가 조건이 적용될 수 있습니다.',
      source_url: sourceUrl, source_label: sourceLabel, verified_on: '2026-12-28',
    },
    {
      id: `${airlineId}-powerbank-checked`, airline_id: airlineId, category: 'restricted', title: '보조배터리 위탁·기내 보관',
      summary: '위탁 불가 · 기내 사용·충전·선반 보관 금지 · 단락 방지 후 직접 소지',
      details: '보조배터리는 위탁 수하물로 부칠 수 없습니다. 단자를 보호하고 몸에 직접 소지하거나 좌석 앞 주머니에 보관하세요. 기내 선반 보관과 기내 사용·충전은 금지됩니다.',
      source_url: checkedSourceUrl, source_label: checkedSourceLabel, verified_on: '2026-12-28',
    },
  ];
}

export const seedRules: BaggageRule[] = [
  {
    id: 'ke-cabin-allowance', airline_id: 'ke', category: 'carry_on', title: '기내 휴대 수하물',
    summary: '일반석 기준 1개 · 총 10kg 이내 · 세 변 합 115cm 이내',
    details: '개인 소지품 허용량과 일부 노선의 적용 기준은 다를 수 있습니다. 2026년 12월 17일부터 일부 노선에 별도 기준이 적용되므로 여정별 안내를 확인하세요.',
    source_url: sources.keCarry, source_label: '대한항공 기내 수하물', verified_on: verifiedOn,
  },
  {
    id: 'ke-checked-allowance', airline_id: 'ke', category: 'checked', title: '무료 위탁 수하물',
    summary: '국내선 일반석 20kg 이하 · 국제선은 운임·노선별 상이',
    details: '국제선 일반석은 일부 운임에서 23kg 1개 기준이 적용되며, 미주 구간·좌석 등급·공동운항 여부에 따라 달라집니다. 최종 허용량은 e-티켓에서 확인하세요.',
    source_url: sources.keChecked, source_label: '대한항공 무료 수하물', verified_on: verifiedOn,
  },
  {
    id: 'ke-checked-size', airline_id: 'ke', category: 'checked', title: '위탁 수하물 크기',
    summary: '세 변의 합 158cm 이내 (손잡이·바퀴 포함)',
    details: '단일 수하물의 중량과 노선별 최대 허용량은 별도 제한이 있을 수 있습니다.',
    source_url: sources.keChecked, source_label: '대한항공 무료 수하물', verified_on: verifiedOn,
  },
  {
    id: 'ke-restricted', airline_id: 'ke', category: 'restricted', title: '제한 품목 확인',
    summary: '배터리·액체류·위험물은 공식 제한 품목 안내를 확인하세요.',
    details: '기내·위탁 허용 여부는 제품 종류와 용량, 출발지 보안 기준에 따라 달라질 수 있습니다.',
    source_url: sources.keRestricted, source_label: '대한항공 제한 품목', verified_on: verifiedOn,
  },
  ...makePowerBankRules('ke', sources.koreanBatteryPolicy, '국토교통부 보조배터리 기준'),

  {
    id: '7c-cabin-allowance', airline_id: '7c', category: 'carry_on', title: '기내 휴대 수하물',
    summary: '휴대 수하물 1개 + 개인 소지품 1개 · 합산 10kg 이내',
    details: '휴대 수하물은 세 변 합 115cm 이내(최대 40×20×55cm), 개인 소지품은 40×30×15cm 이내입니다.',
    source_url: sources.jejuCarry, source_label: '제주항공 기내 수하물', verified_on: verifiedOn,
  },
  {
    id: '7c-checked-allowance', airline_id: '7c', category: 'checked', title: '무료 위탁 수하물',
    summary: 'Basic 무료 없음 · Standard 15kg · Biz Lite 30kg (일반 국제선 기준)',
    details: '국내선·국제선 운임과 괌·사이판 구간에 따라 허용량과 개수 기준이 달라집니다. 예약 내역의 운임 옵션을 확인하세요.',
    source_url: sources.jejuChecked, source_label: '제주항공 국제선 운임 안내', verified_on: verifiedOn,
  },
  {
    id: '7c-checked-size', airline_id: '7c', category: 'checked', title: '위탁 수하물 크기',
    summary: '일반 위탁 수하물 1개당 세 변 합 158cm 이내 · 32kg 이하',
    details: '괌·사이판 구간은 개수별 허용량이 적용될 수 있습니다.',
    source_url: sources.jejuChecked, source_label: '제주항공 국제선 운임 안내', verified_on: verifiedOn,
  },
  {
    id: '7c-restricted', airline_id: '7c', category: 'restricted', title: '제한 품목 확인',
    summary: '배터리·액체류·위험물은 품목별 운송 제한을 확인하세요.',
    details: '기내·위탁 허용 여부는 제품 종류, 배터리 용량, 출발지 보안 기준에 따라 달라질 수 있습니다.',
    source_url: sources.jejuRestricted, source_label: '제주항공 운송 제한 품목', verified_on: verifiedOn,
  },
  ...makePowerBankRules('7c', sources.jejuBattery, '제주항공 보조배터리 기준'),

  {
    id: 'lj-cabin-allowance', airline_id: 'lj', category: 'carry_on', title: '기내 휴대 수하물',
    summary: '1개 · 10kg 이하 · 세 변 합 115cm 이내',
    details: '각 변 최대 크기는 40×20×55cm입니다. 좌석 등급이나 운항편에 따라 추가 허용량이 다를 수 있습니다.',
    source_url: sources.jinCarry, source_label: '진에어 수하물 안내', verified_on: verifiedOn,
  },
  {
    id: 'lj-checked-allowance', airline_id: 'lj', category: 'checked', title: '무료 위탁 수하물',
    summary: '국내선 일반석 15kg · 지니비즈 30kg',
    details: '국제선은 운임·노선에 따라 달라지며, 미주·호주 구간에는 개수 기준이 적용될 수 있습니다. e-티켓에서 최종 허용량을 확인하세요.',
    source_url: sources.jinChecked, source_label: '진에어 국내 여객 운송 약관', verified_on: verifiedOn,
  },
  {
    id: 'lj-checked-size', airline_id: 'lj', category: 'checked', title: '위탁 수하물 크기',
    summary: '노선·운임별 기준을 확인하세요. 일반 수하물은 e-티켓 기준이 우선입니다.',
    details: '운항 노선에 따라 허용 무게와 개수, 최대 규격이 달라집니다.',
    source_url: sources.jinCarry, source_label: '진에어 수하물 안내', verified_on: verifiedOn,
  },
  {
    id: 'lj-restricted', airline_id: 'lj', category: 'restricted', title: '배터리·제한 품목',
    summary: '보조배터리·무선 발열 제품 등은 최신 제한 안내를 확인하세요.',
    details: '배터리 용량과 분리 가능 여부에 따라 운송 조건이 달라질 수 있습니다.',
    source_url: sources.jinRestricted, source_label: '진에어 배터리 안내', verified_on: verifiedOn,
  },
  ...makePowerBankRules('lj', sources.jinBattery, '진에어 보조배터리 반입 절차'),

  {
    id: 'tw-cabin-allowance', airline_id: 'tw', category: 'carry_on', title: '기내 휴대 수하물',
    summary: '일반·스마트·이벤트 운임: 휴대용 가방 1개 + 개인 소지품 1개 · 총 10kg 이내',
    details: '휴대용 가방은 세 변 합 115cm 이내(최대 40×20×55cm), 개인 소지품은 40×30×15cm 이내입니다. 비즈니스 운임은 별도 기준이 적용됩니다.',
    source_url: sources.twayCarry, source_label: '티웨이항공 무료·위탁 수하물 안내', verified_on: twayVerifiedOn,
  },
  {
    id: 'tw-checked-allowance', airline_id: 'tw', category: 'checked', title: '무료 위탁 수하물',
    summary: '국내·국제 노선과 운임에 따라 무료 허용량이 달라집니다. e-티켓 기준을 확인하세요.',
    details: '위탁 수하물은 세 변 합 203cm 이내, 1개당 32kg 이하입니다. 노선별 예외와 무료 허용량은 예약한 운임에 따라 다릅니다.',
    source_url: sources.twayCarry, source_label: '티웨이항공 무료·위탁 수하물 안내', verified_on: twayVerifiedOn,
  },
  {
    id: 'tw-restricted', airline_id: 'tw', category: 'restricted', title: '운송 제한 물품',
    summary: '위험물·날카로운 물품·액체류는 물품 종류와 국내선·국제선 기준에 따라 제한됩니다.',
    details: '국제선 액체류는 개별 용기 100ml 이하, 총 1L 이하 기준이 적용됩니다. 예외 품목과 위탁 가능 여부를 공식 안내에서 확인하세요.',
    source_url: sources.twayRestricted, source_label: '티웨이항공 운송 제한 물품', verified_on: twayVerifiedOn,
  },
  ...makePowerBankRules(
    'tw',
    sources.twayBatteryPolicy,
    '대한민국 정책브리핑 보조배터리 반입 기준',
    sources.twayRestricted,
    '티웨이항공 운송 제한 물품',
  ),

  {
    id: 'bx-cabin-allowance', airline_id: 'bx', category: 'carry_on', title: '기내 휴대 수하물',
    summary: '1개 · 10kg 이내 · 세 변 합 115cm 이내',
    details: '노트북 가방 또는 작은 핸드백을 추가로 휴대할 수 있는 기준이 별도 안내되어 있습니다.',
    source_url: sources.airBusan, source_label: '에어부산 무료 수하물', verified_on: verifiedOn,
  },
  {
    id: 'bx-checked-allowance', airline_id: 'bx', category: 'checked', title: '무료 위탁 수하물',
    summary: '국내선·일반 국제선 일부 운임 15kg · 특가 운임은 미제공일 수 있음',
    details: '운임 종류와 미주 노선에 따라 허용량이 다릅니다. 예약 확인서와 항공권의 기준을 확인하세요.',
    source_url: sources.airBusan, source_label: '에어부산 무료 수하물', verified_on: verifiedOn,
  },
  {
    id: 'bx-checked-size', airline_id: 'bx', category: 'checked', title: '위탁 수하물 크기',
    summary: '노선별 크기 제한 적용 · 일반 안내상 최대 203cm, 32kg 초과는 사전 문의',
    details: '미주 구간 등은 별도 크기 기준이 적용될 수 있습니다.',
    source_url: sources.airBusan, source_label: '에어부산 무료 수하물', verified_on: verifiedOn,
  },
  {
    id: 'bx-restricted', airline_id: 'bx', category: 'restricted', title: '제한 품목 확인',
    summary: '위험물·배터리 등은 항공사 제한 품목과 공항 보안 기준을 확인하세요.',
    details: '탑승구 보안 검색 결과에 따라 운송이 제한될 수 있습니다.',
    source_url: sources.airBusan, source_label: '에어부산 무료 수하물', verified_on: verifiedOn,
  },
  ...makePowerBankRules('bx', sources.airBusanRestricted, '에어부산 운송제한 물품'),

  {
    id: 'rs-cabin-allowance', airline_id: 'rs', category: 'carry_on', title: '기내 휴대 수하물',
    summary: '1개 · 10kg 이하 · 세 변 합 115cm 이내',
    details: '기내 탑재 공간과 노선·국가 규정에 따라 제한될 수 있습니다.',
    source_url: sources.airSeoul, source_label: '에어서울 수하물 안내', verified_on: verifiedOn,
  },
  {
    id: 'rs-checked-allowance', airline_id: 'rs', category: 'checked', title: '무료 위탁 수하물',
    summary: '정규·할인 운임은 일반적으로 15kg 이내 · 특가 운임은 무료 허용량이 없을 수 있음',
    details: '국내선·국제선과 구매 운임에 따라 다릅니다. 항공권 예약 내역에서 최종 허용량을 확인하세요.',
    source_url: sources.airSeoul, source_label: '에어서울 수하물 안내', verified_on: verifiedOn,
  },
  {
    id: 'rs-checked-size', airline_id: 'rs', category: 'checked', title: '위탁 수하물 크기',
    summary: '일반 위탁 수하물 1개당 세 변 합 203cm 이내',
    details: '구간·운임별 제한과 초과 요금이 다르므로 예약 내역을 함께 확인하세요.',
    source_url: sources.airSeoul, source_label: '에어서울 수하물 안내', verified_on: verifiedOn,
  },
  {
    id: 'rs-restricted', airline_id: 'rs', category: 'restricted', title: '제한 품목 확인',
    summary: '액체류·배터리·위험물은 출발 공항과 운송 구간의 기준을 확인하세요.',
    details: '품목에 따라 기내 반입과 위탁 운송이 각각 제한될 수 있습니다.',
    source_url: 'https://flyairseoul.com/CW/ko/terms01.do', source_label: '에어서울 운송 약관', verified_on: verifiedOn,
  },
  ...makePowerBankRules('rs', sources.airSeoulBattery, '에어서울 보조배터리 기준'),

  {
    id: 'ze-cabin-allowance', airline_id: 'ze', category: 'carry_on', title: '기내 휴대 수하물',
    summary: '1개 · 10kg 이하 · 세 변 합 115cm 이내',
    details: '국내선과 국제선 운송 약관에서 세부 변 길이 기준이 다를 수 있습니다.',
    source_url: sources.eastarDomestic, source_label: '이스타항공 국내 여객 운송 약관', verified_on: verifiedOn,
  },
  {
    id: 'ze-checked-allowance', airline_id: 'ze', category: 'checked', title: '무료 위탁 수하물',
    summary: '국내선 정규·할인 운임 15kg · 이벤트 운임은 미제공일 수 있음',
    details: '국제선은 예약 운임과 구간 기준이 다를 수 있습니다. e-티켓의 무료 수하물 표시를 확인하세요.',
    source_url: sources.eastarDomestic, source_label: '이스타항공 국내 여객 운송 약관', verified_on: verifiedOn,
  },
  {
    id: 'ze-checked-size', airline_id: 'ze', category: 'checked', title: '위탁 수하물 크기',
    summary: '일반 안내상 세 변 합 203cm 초과 또는 32kg 초과는 사전 협의가 필요할 수 있음',
    details: '초과 크기·무게는 운송이 거절될 수 있으므로 출발 전 항공사에 문의하세요.',
    source_url: sources.eastarInternational, source_label: '이스타항공 국제 여객 운송 약관', verified_on: verifiedOn,
  },
  {
    id: 'ze-restricted', airline_id: 'ze', category: 'restricted', title: '제한 품목 확인',
    summary: '위험물·배터리 등은 최신 항공사 제한 품목 안내를 확인하세요.',
    details: '운송 가능 여부는 품목의 종류와 상태, 출발지 보안 규정에 따라 달라질 수 있습니다.',
    source_url: sources.eastarInternational, source_label: '이스타항공 국제 여객 운송 약관', verified_on: verifiedOn,
  },
  ...makePowerBankRules('ze', sources.eastarBattery, '이스타항공 보조배터리 안내'),
];

export const seedFaqs: Faq[] = seedAirlines.flatMap((airline) => {
  const rules = seedRules.filter((rule) => rule.airline_id === airline.id);
  const carry = rules.find((rule) => rule.category === 'carry_on');
  const checked = rules.find((rule) => rule.category === 'checked' && rule.title === '무료 위탁 수하물');
  const restricted = rules.find((rule) => rule.category === 'restricted');
  const batteryCabin = rules.find((rule) => rule.category === 'restricted' && rule.title === '보조배터리 기내 반입');
  const batteryChecked = rules.find((rule) => rule.category === 'restricted'
    && rule.title.includes('보조배터리')
    && rule.title.includes('위탁'));
  return [
    {
      id: `${airline.id}-faq-carry`, airline_id: airline.id,
      question: '기내 수하물의 크기와 무게는 얼마까지인가요?',
      answer: `${carry?.summary ?? '항공사 기준을 확인하세요.'} ${carry?.details ?? ''}`,
      keywords: ['기내', '휴대', '크기', '무게', '캐리어', '가방'],
      source_url: carry?.source_url ?? airline.baggage_url, verified_on: verifiedOn,
    },
    {
      id: `${airline.id}-faq-checked`, airline_id: airline.id,
      question: '무료 위탁 수하물은 몇 kg까지 가능한가요?',
      answer: `${checked?.summary ?? '항공사 기준을 확인하세요.'} ${checked?.details ?? ''}`,
      keywords: ['위탁', '무료', '부치는', '무게', 'kg', '수하물'],
      source_url: checked?.source_url ?? airline.baggage_url, verified_on: verifiedOn,
    },
    {
      id: `${airline.id}-faq-restricted`, airline_id: airline.id,
      question: '보조배터리나 제한 품목은 어디서 확인하나요?',
      answer: `${restricted?.summary ?? '항공사 제한 품목 안내를 확인하세요.'} ${restricted?.details ?? ''}`,
      keywords: ['보조배터리', '배터리', '액체', '제한', '위험물', '기내 반입'],
      source_url: restricted?.source_url ?? airline.baggage_url, verified_on: verifiedOn,
    },
    ...(batteryCabin ? [{
      id: `${airline.id}-faq-powerbank-cabin`, airline_id: airline.id,
      question: '보조배터리를 기내에 몇 개까지 가져갈 수 있나요?',
      answer: `${batteryCabin.summary} ${batteryCabin.details}`,
      keywords: ['보조배터리', '배터리', '기내', '반입', '개수', 'Wh', 'mAh', '전압'],
      source_url: batteryCabin.source_url, verified_on: batteryCabin.verified_on,
    }] : []),
    ...(batteryChecked ? [{
      id: `${airline.id}-faq-powerbank-checked`, airline_id: airline.id,
      question: '보조배터리를 위탁 수하물로 부칠 수 있나요?',
      answer: `${batteryChecked.summary} ${batteryChecked.details}`,
      keywords: ['보조배터리', '배터리', '위탁', '부치다', '맡기다', '기내 보관', '단자', '충전'],
      source_url: batteryChecked.source_url, verified_on: batteryChecked.verified_on,
    }] : []),
  ];
});
