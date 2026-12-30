# Supabase와 Gemini 설정

## 프로젝트

- Supabase 프로젝트: carryon-rules
- 프로젝트 참조값: aeabmsjkfwaaujypalqi
- 리전: 서울(ap-northeast-2), Free 플랜
- 테이블: airlines, baggage_rules, faqs, ai_judgments
- 항공사 초기 자료 6곳의 규정 확인 기준일: 2026-12-23

## Gemini 판별기

Edge Function judge-item은 Gemini Interactions API를 서버에서 호출합니다. 기본 모델은 gemini-4-hydrogen이며, 키가 앱 코드에 노출되지 않도록 Supabase Edge Function Secret으로 보관해야 합니다.

Supabase Dashboard의 Edge Functions > Secrets에서 다음 값을 설정합니다.

- Key: GEMINI_API_KEY
- Value: Google AI Studio에서 발급한 키
- 선택 설정: GEMINI_MODEL=gemini-4-hydrogen
- 선택 설정: ANALYTICS_ADMIN_EMAIL=분석 대시보드 관리자 계정 이메일

분석 대시보드 Edge Function을 새로 배포할 때는 `ANALYTICS_ADMIN_EMAIL`을 Supabase Edge Function Secret으로 설정합니다. 관리자 이메일은 앱 번들이나 공개 GitHub 저장소에 넣지 않습니다.

로컬 실행용 환경 변수 예시는 supabase/functions/.env.example에 있습니다. 실제 키를 넣은 .env는 Git에 커밋하지 않습니다. 루트 Expo 앱에는 Supabase URL과 publishable key만 둡니다. Supabase secret key와 Gemini API key는 앱에 넣지 않습니다.

이 앱은 Google AI Studio의 Free 등급을 사용하며 결제나 유료 등급을 활성화하지 않습니다. 무료 요청 한도에 도달하면 잠시 후 다시 시도해야 합니다. 무료 API 입력 데이터는 Google 서비스 개선에 사용될 수 있어 앱에서 전송 동의를 받습니다. 요청은 Interactions API의 store=false 옵션을 사용해 상호작용 기록 저장을 끕니다.

무료 경로에는 외부 쇼핑몰 상품 검색을 연결하지 않았습니다. 판별은 사용자가 입력한 정보, 사진에서 명확히 확인되는 내용, Supabase의 항공사 규정만 이용합니다. 제품명만 있고 판단에 필요한 치수·무게·용량·배터리 정보가 없으면 추측하지 않고 확인 필요로 반환합니다. 숫자 기준이 있는 규정은 사진에서 크기를 추정하지 않으며, 라벨이나 사용자가 제공한 규격을 요구합니다.

Gemini API 공식 문서:

- Interactions API: https://ai.google.dev/gemini-api/docs/interactions-overview
- 이미지 입력: https://ai.google.dev/gemini-api/docs/image-understanding
- 모델별 Free 등급과 검색 grounding 가격: https://ai.google.dev/gemini-api/docs/pricing

## 판별 기록과 사진

사진 원본과 입력 검색어는 ai_judgments에 저장하지 않습니다. 판별 기록에는 항공사, 검색 방식, 기내·위탁 결과, 판정 이유, 근거 규정 요약, 측정 필요 여부를 저장합니다. 이유 문구에는 제품 정보 일부가 포함될 수 있습니다.

## 앱 환경 변수

루트의 .env.example을 참고해 .env를 설정합니다. 앱에는 Supabase URL과 publishable key만 필요합니다.

~~~env
EXPO_PUBLIC_SUPABASE_URL=https://aeabmsjkfwaaujypalqi.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<Supabase publishable key>
~~~

앱의 클라이언트 환경 변수에 service role key, Supabase secret key 또는 Gemini API key를 넣지 않습니다.

## 배포

함수 소스는 supabase/functions/judge-item/index.ts입니다. 배포 전에 Supabase Edge Function Secrets에 GEMINI_API_KEY가 등록되어 있는지 확인하고, judge-item 함수를 배포합니다. 이 프로젝트의 데이터베이스와 API는 Supabase MCP로 관리합니다.

## 규정 자료 갱신

초기 자료는 항공사 공식 페이지를 참고해 입력했습니다. 수하물·위험물 규정은 항공사, 운항 구간, 공동운항 여부와 공항 보안 검색에 따라 달라질 수 있으므로 출발 전에 공식 안내를 확인합니다. 규정을 갱신할 때는 공식 출처를 다시 확인하고 verified_on 날짜를 바꿉니다.
