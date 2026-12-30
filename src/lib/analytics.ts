import { getGeminiDataConsent } from './judge-preferences';
import { supabase } from './supabase';

export type UsageEventName =
  | 'page_view'
  | 'landing_cta'
  | 'ai_judgment_started'
  | 'ai_judgment_completed'
  | 'ai_judgment_failed'
  | 'airline_selected'
  | 'category_selected'
  | 'rule_view'
  | 'rule_source_click'
  | 'faq_search'
  | 'consultation_click'
  | 'official_faq_click';

export type UsageEventDetails = {
  airlineCode?: string | null;
  productCategory?: string | null;
  searchMethod?: 'text' | 'photo' | null;
  outcome?: 'allowed' | 'prohibited' | 'unknown' | 'found' | 'not_found' | 'error' | null;
};

const pagePaths = new Set([
  '/',
  '/airlines',
  '/judge',
  '/judge-item',
  '/support',
  '/landing',
  '/presentation',
  '/analytics',
]);

let cachedConsent: boolean | null = null;
let consentLoad: Promise<boolean> | null = null;
let eventSequence = 0;
let lastPagePath = '';
let lastPageAt = 0;
const consentListeners = new Set<(accepted: boolean) => void>();

function createSessionId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const value = Math.floor(Math.random() * 16);
    const next = character === 'x' ? value : (value & 0x3) | 0x8;
    return next.toString(16);
  });
}

const sessionId = createSessionId();

export function setUsageAnalyticsConsent(accepted: boolean) {
  cachedConsent = accepted;
  consentLoad = null;
  for (const listener of consentListeners) listener(accepted);
}

export function subscribeUsageAnalyticsConsent(listener: (accepted: boolean) => void) {
  consentListeners.add(listener);
  return () => { consentListeners.delete(listener); };
}

export function initializeUsageAnalytics() {
  if (cachedConsent !== null) return Promise.resolve(cachedConsent);
  if (!consentLoad) {
    consentLoad = getGeminiDataConsent()
      .then((accepted) => {
        if (cachedConsent === null) setUsageAnalyticsConsent(accepted);
        return cachedConsent ?? accepted;
      })
      .catch(() => {
        if (cachedConsent === null) setUsageAnalyticsConsent(false);
        return cachedConsent ?? false;
      });
  }
  return consentLoad;
}

export function trackUsageEvent(
  eventName: UsageEventName,
  pagePath: string,
  details: UsageEventDetails = {},
) {
  if (!pagePaths.has(pagePath)) return;

  const sequenceNo = ++eventSequence;
  void initializeUsageAnalytics().then(async (accepted) => {
    if (!accepted || !supabase) return;

    await supabase.from('analytics_events').insert({
      session_id: sessionId,
      sequence_no: sequenceNo,
      event_name: eventName,
      page_path: pagePath,
      airline_code: details.airlineCode ?? null,
      product_category: details.productCategory ?? null,
      search_method: details.searchMethod ?? null,
      outcome: details.outcome ?? null,
    });
  }).catch(() => undefined);
}

export function trackPageView(pagePath: string) {
  const now = Date.now();
  if (pagePath === lastPagePath && now - lastPageAt < 1200) return;
  lastPagePath = pagePath;
  lastPageAt = now;
  trackUsageEvent('page_view', pagePath);
}
