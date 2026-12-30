export type RuleCategory = 'carry_on' | 'checked' | 'restricted';
export type SearchMethod = 'text' | 'photo';
export type Verdict = 'allowed' | 'prohibited' | 'unknown';
export type ProductCategory =
  | 'power_bank'
  | 'battery_electronics'
  | 'liquid'
  | 'spray'
  | 'medicine'
  | 'food'
  | 'sharp_sport_tool'
  | 'other';

export interface BatterySpecs {
  capacity_mah: number | null;
  voltage_v: number | null;
  energy_wh: number | null;
  charging_input: string | null;
}

export interface Airline {
  id: string;
  code: string;
  name_ko: string;
  name_en: string;
  baggage_url: string;
  support_url: string;
  faq_url: string;
  status_note: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface BaggageRule {
  id: string;
  airline_id: string;
  category: RuleCategory;
  title: string;
  summary: string;
  details: string;
  source_url: string;
  source_label: string;
  verified_on: string;
}

export interface Faq {
  id: string;
  airline_id: string;
  question: string;
  answer: string;
  keywords: string[];
  source_url: string;
  verified_on: string;
}

export interface ProductSource {
  title: string;
  url: string;
}

export interface RuleEvidence {
  id: string;
  title: string;
  summary: string;
  source_url: string;
}

export interface Judgment {
  id: string;
  product_name: string;
  product_specs_found: boolean;
  spec_evidence: string;
  battery_specs: BatterySpecs | null;
  cabin_result: Verdict;
  checked_result: Verdict;
  cabin_reason: string;
  checked_reason: string;
  rule_summaries: RuleEvidence[];
  product_sources: ProductSource[];
  needs_measurement: boolean;
}

export interface Catalog {
  airlines: Airline[];
  rules: BaggageRule[];
  faqs: Faq[];
  source: 'supabase' | 'sample' | 'fallback';
}
