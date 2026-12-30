import { createClient } from 'npm:@supabase/supabase-js@2';

type UsageEvent = {
  session_id: string;
  sequence_no: number;
  event_name: string;
  page_path: string;
  airline_code: string | null;
  product_category: string | null;
  search_method: string | null;
  outcome: string | null;
  created_at: string;
};

type JudgmentRow = {
  search_method: string;
  product_category: string;
  cabin_result: string;
  checked_result: string;
  created_at: string;
};

const ADMIN_EMAIL = Deno.env.get('ANALYTICS_ADMIN_EMAIL')?.trim().toLowerCase() ?? '';
const PAGE_SIZE = 1000;
const MAX_ROWS = 20000;
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function countValues(rows: { value: string }[]) {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row.value, (counts.get(row.value) ?? 0) + 1);
  return [...counts.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count);
}

function kstDate(value: string | Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(typeof value === 'string' ? new Date(value) : value);
  const year = parts.find((part) => part.type === 'year')?.value ?? '1970';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

function makeFunnel(events: UsageEvent[], steps: { label: string; matches: (event: UsageEvent) => boolean }[]) {
  const sessions = new Map<string, UsageEvent[]>();
  for (const event of events) {
    const list = sessions.get(event.session_id) ?? [];
    list.push(event);
    sessions.set(event.session_id, list);
  }

  const counts = steps.map(() => 0);
  for (const sessionEvents of sessions.values()) {
    sessionEvents.sort((a, b) => a.sequence_no - b.sequence_no);
    let cursor = 0;
    for (let stepIndex = 0; stepIndex < steps.length; stepIndex += 1) {
      const foundAt = sessionEvents.findIndex((event, index) => index >= cursor && steps[stepIndex]!.matches(event));
      if (foundAt < 0) break;
      counts[stepIndex] = (counts[stepIndex] ?? 0) + 1;
      cursor = foundAt + 1;
    }
  }

  const start = counts[0] ?? 0;
  return steps.map((step, index) => {
    const previous = index === 0 ? start : counts[index - 1] ?? 0;
    const count = counts[index] ?? 0;
    return {
      label: step.label,
      sessions: count,
      fromPreviousPercent: index === 0 ? 100 : previous ? Math.round((count / previous) * 100) : 0,
      fromStartPercent: start ? Math.round((count / start) * 100) : 0,
    };
  });
}

function pagesSummary(events: UsageEvent[]) {
  const pages = new Map<string, { views: number; sessions: Set<string> }>();
  for (const event of events) {
    if (event.event_name !== 'page_view') continue;
    const current = pages.get(event.page_path) ?? { views: 0, sessions: new Set<string>() };
    current.views += 1;
    current.sessions.add(event.session_id);
    pages.set(event.page_path, current);
  }
  return [...pages.entries()]
    .map(([path, value]) => ({ path, views: value.views, sessions: value.sessions.size }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);
}

function dailySummary(events: UsageEvent[], rangeDays: number, now: Date) {
  const buckets = new Map<string, { sessions: Set<string>; pageViews: number; aiResults: number }>();
  for (const event of events) {
    const date = kstDate(event.created_at);
    const bucket = buckets.get(date) ?? { sessions: new Set<string>(), pageViews: 0, aiResults: 0 };
    bucket.sessions.add(event.session_id);
    if (event.event_name === 'page_view') bucket.pageViews += 1;
    if (event.event_name === 'ai_judgment_completed') bucket.aiResults += 1;
    buckets.set(date, bucket);
  }

  return Array.from({ length: rangeDays }, (_, index) => {
    const date = kstDate(new Date(now.getTime() - (rangeDays - index - 1) * 86400000));
    const bucket = buckets.get(date);
    return {
      date,
      sessions: bucket?.sessions.size ?? 0,
      pageViews: bucket?.pageViews ?? 0,
      aiResults: bucket?.aiResults ?? 0,
    };
  });
}

function judgmentsSummary(rows: JudgmentRow[]) {
  return {
    byMethod: countValues(rows.map((row) => ({ value: row.search_method }))),
    byCategory: countValues(rows.map((row) => ({ value: row.product_category }))),
    cabinResults: countValues(rows.map((row) => ({ value: row.cabin_result }))),
    checkedResults: countValues(rows.map((row) => ({ value: row.checked_result }))),
  };
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  const authHeader = request.headers.get('Authorization') ?? '';
  const accessToken = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!accessToken) return jsonResponse({ error: '로그인이 필요합니다.' }, 401);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_PUBLISHABLE_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_SECRET_KEY');
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse({ error: '분석 서버 설정을 확인할 수 없습니다.' }, 500);
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(accessToken);
  const user = authData.user;
  if (!ADMIN_EMAIL || authError || !user || user.is_anonymous || user.email?.trim().toLowerCase() !== ADMIN_EMAIL) {
    return jsonResponse({ error: '이 계정은 분석 대시보드에 접근할 수 없습니다.' }, 403);
  }

  let requestBody: { rangeDays?: unknown } = {};
  try {
    requestBody = await request.json();
  } catch {
    return jsonResponse({ error: '조회 기간을 확인해 주세요.' }, 400);
  }
  const allowedRanges = [7, 30, 90] as const;
  const rangeDays = allowedRanges.includes(requestBody.rangeDays as (typeof allowedRanges)[number])
    ? requestBody.rangeDays as (typeof allowedRanges)[number]
    : 30;

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const now = new Date();
  const start = new Date(now.getTime() - rangeDays * 86400000);
  const startIso = start.toISOString();
  const nowIso = now.toISOString();
  const events: UsageEvent[] = [];
  const judgments: JudgmentRow[] = [];
  let truncated = false;

  try {
    for (let offset = 0; offset < MAX_ROWS; offset += PAGE_SIZE) {
      const { data, error } = await admin
        .from('analytics_events')
        .select('session_id, sequence_no, event_name, page_path, airline_code, product_category, search_method, outcome, created_at')
        .gte('created_at', startIso)
        .lt('created_at', nowIso)
        .order('created_at', { ascending: true })
        .order('id', { ascending: true })
        .range(offset, offset + PAGE_SIZE - 1);
      if (error) throw error;
      const batch = (data ?? []) as UsageEvent[];
      events.push(...batch);
      if (batch.length < PAGE_SIZE) break;
      if (offset + PAGE_SIZE >= MAX_ROWS) truncated = true;
    }

    for (let offset = 0; offset < MAX_ROWS; offset += PAGE_SIZE) {
      const { data, error } = await admin
        .from('ai_judgments')
        .select('search_method, product_category, cabin_result, checked_result, created_at')
        .gte('created_at', startIso)
        .lt('created_at', nowIso)
        .order('created_at', { ascending: true })
        .order('id', { ascending: true })
        .range(offset, offset + PAGE_SIZE - 1);
      if (error) throw error;
      const batch = (data ?? []) as JudgmentRow[];
      judgments.push(...batch);
      if (batch.length < PAGE_SIZE) break;
      if (offset + PAGE_SIZE >= MAX_ROWS) truncated = true;
    }
  } catch {
    return jsonResponse({ error: '분석 데이터를 읽지 못했습니다. 잠시 후 다시 시도해 주세요.' }, 500);
  }

  const { count: lifetimeJudgments, error: countError } = await admin
    .from('ai_judgments')
    .select('id', { count: 'exact', head: true });
  if (countError) return jsonResponse({ error: '판별 누적 기록을 읽지 못했습니다.' }, 500);

  const uniqueSessions = new Set(events.map((event) => event.session_id)).size;
  const pageViews = events.filter((event) => event.event_name === 'page_view').length;
  const aiStarted = events.filter((event) => event.event_name === 'ai_judgment_started').length;
  const aiCompleted = events.filter((event) => event.event_name === 'ai_judgment_completed').length;
  const faqSearches = events.filter((event) => event.event_name === 'faq_search').length;
  const consultationClicks = events.filter((event) => event.event_name === 'consultation_click').length;

  const home = (event: UsageEvent) => event.event_name === 'page_view' && event.page_path === '/';
  const supportPage = (event: UsageEvent) => event.event_name === 'page_view' && event.page_path === '/support';
  const judgePage = (event: UsageEvent) => event.event_name === 'page_view' && event.page_path === '/judge';
  const judgeItemPage = (event: UsageEvent) => event.event_name === 'page_view' && event.page_path === '/judge-item';
  const airlinesPage = (event: UsageEvent) => event.event_name === 'page_view' && event.page_path === '/airlines';

  return jsonResponse({
    rangeDays,
    truncated,
    totals: {
      sessions: uniqueSessions,
      pageViews,
      aiStarted,
      aiCompleted,
      faqSearches,
      consultationClicks,
      aiCompletionRate: aiStarted ? Math.round((aiCompleted / aiStarted) * 100) : 0,
      averagePagesPerSession: uniqueSessions ? Number((pageViews / uniqueSessions).toFixed(1)) : 0,
      judgmentsInRange: judgments.length,
      lifetimeJudgments: lifetimeJudgments ?? 0,
    },
    pages: pagesSummary(events),
    daily: dailySummary(events, rangeDays, now),
    funnels: {
      ai: makeFunnel(events, [
        { label: '홈', matches: home },
        { label: 'AI 진입', matches: judgePage },
        { label: '상품 정보', matches: judgeItemPage },
        { label: '판정 시작', matches: (event) => event.event_name === 'ai_judgment_started' },
        { label: '결과 확인', matches: (event) => event.event_name === 'ai_judgment_completed' },
      ]),
      rules: makeFunnel(events, [
        { label: '홈', matches: home },
        { label: '항공사 규정', matches: airlinesPage },
        { label: '규정 표시', matches: (event) => event.event_name === 'rule_view' },
        { label: '공식 출처 열기', matches: (event) => event.event_name === 'rule_source_click' },
      ]),
      faq: makeFunnel(events, [
        { label: '홈', matches: home },
        { label: '상담·FAQ', matches: supportPage },
        { label: 'FAQ 검색', matches: (event) => event.event_name === 'faq_search' },
      ]),
      contact: makeFunnel(events, [
        { label: '홈', matches: home },
        { label: '상담·FAQ', matches: supportPage },
        { label: '공식 상담 열기', matches: (event) => event.event_name === 'consultation_click' },
      ]),
      landing: makeFunnel(events, [
        { label: '서비스 소개', matches: (event) => event.event_name === 'page_view' && event.page_path === '/landing' },
        { label: '시작하기 클릭', matches: (event) => event.event_name === 'landing_cta' },
        { label: 'AI 진입', matches: judgePage },
        { label: '상품 정보', matches: judgeItemPage },
        { label: '결과 확인', matches: (event) => event.event_name === 'ai_judgment_completed' },
      ]),
    },
    judgments: judgmentsSummary(judgments),
  });
});
