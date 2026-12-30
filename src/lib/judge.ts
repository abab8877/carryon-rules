import { ensureAnonymousSession, isSupabaseConfigured, supabase } from './supabase';
import type { Judgment, ProductCategory, SearchMethod } from './types';

export async function judgeProduct({
  airlineId,
  productCategory,
  searchMethod,
  query,
  images,
  dataConsent,
}: {
  airlineId: string;
  productCategory: ProductCategory;
  searchMethod: SearchMethod;
  query: string;
  images?: { imageBase64: string; mimeType: string }[];
  dataConsent: boolean;
}): Promise<Judgment> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('AI 판별을 사용하려면 Supabase 연결과 AI Edge Function 설정이 필요합니다.');
  }
  await ensureAnonymousSession();

  const { data, error } = await supabase.functions.invoke('judge-item', {
    body: {
      airlineId,
      productCategory,
      searchMethod,
      query: query.trim(),
      images,
      dataConsent,
    },
  });

  if (error) {
    if (error.context instanceof Response) {
      const body = await error.context.json().catch(() => null) as { error?: unknown } | null;
      if (typeof body?.error === 'string') throw new Error(body.error);
    }
    throw new Error(error.message || 'AI 판별 요청에 실패했습니다.');
  }
  if (!data || !data.cabin_result || !data.checked_result) {
    throw new Error('판별 결과 형식이 올바르지 않습니다. 공식 항공사 안내를 확인해 주세요.');
  }
  if (!Array.isArray(data.rule_summaries) || data.rule_summaries.length !== 2) {
    throw new Error('판별 근거 규정이 부족합니다. 항공사 공식 안내를 확인해 주세요.');
  }
  return data as Judgment;
}
