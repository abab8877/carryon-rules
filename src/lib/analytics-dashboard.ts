import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type AnalyticsRange = 7 | 30 | 90;

export type FunnelStep = {
  label: string;
  sessions: number;
  fromPreviousPercent: number;
  fromStartPercent: number;
};

export type AnalyticsSummary = {
  rangeDays: AnalyticsRange;
  truncated: boolean;
  totals: {
    sessions: number;
    pageViews: number;
    aiStarted: number;
    aiCompleted: number;
    faqSearches: number;
    consultationClicks: number;
    aiCompletionRate: number;
    averagePagesPerSession: number;
    judgmentsInRange: number;
    lifetimeJudgments: number;
  };
  pages: { path: string; views: number; sessions: number }[];
  daily: { date: string; sessions: number; pageViews: number; aiResults: number }[];
  funnels: {
    ai: FunnelStep[];
    rules: FunnelStep[];
    faq: FunnelStep[];
    contact: FunnelStep[];
    landing: FunnelStep[];
  };
  judgments: {
    byMethod: { key: string; count: number }[];
    byCategory: { key: string; count: number }[];
    cabinResults: { key: string; count: number }[];
    checkedResults: { key: string; count: number }[];
  };
};

let analyticsAdminClient: SupabaseClient | null = null;

export function getAnalyticsAdminClient() {
  if (typeof window === 'undefined') return null;
  if (analyticsAdminClient) return analyticsAdminClient;

  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !publishableKey) return null;

  analyticsAdminClient = createClient(url, publishableKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
      storageKey: 'carryon-analytics-dashboard-auth',
    },
  });
  return analyticsAdminClient;
}

export async function fetchAnalyticsSummary(client: SupabaseClient, rangeDays: AnalyticsRange) {
  const { data, error } = await client.functions.invoke('analytics-dashboard', {
    body: { rangeDays },
  });
  if (error) throw new Error(error.message || '분석 데이터를 불러오지 못했습니다.');
  return data as AnalyticsSummary;
}
