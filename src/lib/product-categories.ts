export type { ProductCategory } from './types';

export const productCategories = [
  {
    id: 'power_bank',
    title: '보조배터리',
    hint: '배터리 용량과 전압',
    importantInfo: 'Wh 또는 배터리 용량(mAh)과 정격전압(V), 휴대 개수',
    example: '보조배터리 10,000mAh, 배터리 정격전압 3.7V, 1개',
    simpleExample: '예: 보조배터리',
  },
  {
    id: 'battery_electronics',
    title: '배터리 내장 전자기기',
    hint: '선풍기·카메라·노트북',
    importantInfo: '상품명(예: 휴대폰·노트북), 배터리 종류, Wh 또는 용량(mAh)과 정격전압(V), 내장·분리 여부',
    example: '휴대용 선풍기, 리튬이온 2,000mAh·3.7V(7.4Wh), 배터리 내장',
    simpleExample: '예: 휴대폰, 노트북, 휴대용 선풍기',
  },
  {
    id: 'liquid',
    title: '화장품·액체류',
    hint: '용량·국제선 기준',
    importantInfo: '품목과 액체·젤 여부, 용기 표시 용량(mL), 국내선·국제선, 용기 개수',
    example: '국제선, 로션(액체) 100mL 용기 1개',
    simpleExample: '예: 로션, 샴푸',
  },
  {
    id: 'spray',
    title: '스프레이·에어로졸',
    hint: '용기 표기와 용량',
    importantInfo: '용도(위생·호신·살충), 인화성 표시, 개별 용기 용량(mL 또는 g), 개수',
    example: '헤어스프레이, 불연성 표시, 80mL 용기 1개',
    simpleExample: '예: 헤어스프레이, 살충제 스프레이',
  },
  {
    id: 'medicine',
    title: '의약품·의료용품',
    hint: '처방·제품 정보',
    importantInfo: '약품명과 형태(알약·액체·주사), 용기 용량, 기내 사용량, 처방전·소견서 여부',
    example: '인슐린 주사액 10mL, 비행 중 사용할 양, 처방전 보유',
    simpleExample: '예: 알약, 인슐린 주사',
  },
  {
    id: 'food',
    title: '음식·음료',
    hint: '노선·보안 기준',
    importantInfo: '식품명, 고체·액체·젤 여부, 용기 용량, 도착 국가; 주류는 도수(%)',
    example: '고추장 100mL 용기 1개, 국제선, 도착 국가 일본',
    simpleExample: '예: 고추장, 음료, 술',
  },
  {
    id: 'sharp_sport_tool',
    title: '칼·공구·스포츠용품',
    hint: '기내·위탁 여부',
    importantInfo: '정확한 품목, 날·뾰족한 부분 여부와 날 길이(해당 시), 전체 크기와 무게',
    example: '야구배트, 길이 80cm, 무게 900g; 날 있는 물품이면 날 길이도 입력',
    simpleExample: '예: 과도, 야구배트',
  },
  {
    id: 'other',
    title: '기타 물품',
    hint: '상품명이나 규격 입력',
    importantInfo: '상품명, 가로×세로×높이와 무게, 배터리·액체·스프레이·날 포함 여부',
    example: '마사지건, 22×15×8cm·620g, 리튬이온 배터리 7.4Wh',
    simpleExample: '예: 마사지건, 전동드릴',
  },
] as const;

export function getProductCategory(id: string | undefined) {
  return productCategories.find((category) => category.id === id)
    ?? productCategories[productCategories.length - 1]!;
}
