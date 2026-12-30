import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: false,
        persistSession: false,
      },
    })
  : null;

export async function ensureAnonymousSession() {
  if (!supabase) throw new Error('Supabase 연결 정보가 없습니다.');

  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session) return;

  const result = await supabase.auth.signInAnonymously();
  if (result.error) {
    throw new Error('Supabase에서 익명 로그인을 사용할 수 없습니다. Auth 설정에서 익명 로그인을 켜 주세요.');
  }
}
