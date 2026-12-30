import { seedAirlines, seedFaqs, seedRules } from './seed';
import { supabase } from './supabase';
import type { Catalog } from './types';

export const initialCatalog: Catalog = {
  airlines: seedAirlines,
  rules: seedRules,
  faqs: seedFaqs,
  source: 'sample',
};

export async function loadCatalog(): Promise<Catalog> {
  if (!supabase) return initialCatalog;

  const [airlineResult, ruleResult, faqResult] = await Promise.all([
    supabase.from('airlines').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('baggage_rules').select('*').order('category').order('title'),
    supabase.from('faqs').select('*').order('question'),
  ]);

  if (airlineResult.error || ruleResult.error || faqResult.error) {
    return { ...initialCatalog, source: 'fallback' };
  }

  const airlines = airlineResult.data ?? [];
  if (!airlines.length) return { ...initialCatalog, source: 'fallback' };

  return {
    airlines,
    rules: ruleResult.data ?? [],
    faqs: faqResult.data ?? [],
    source: 'supabase',
  } as Catalog;
}
