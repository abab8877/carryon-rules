import * as SecureStore from 'expo-secure-store';

const DATA_CONSENT_KEY = 'gemini-ai-data-consent-v3';
const PREFERRED_AIRLINE_KEY = 'carryon-preferred-airline-v1';

async function getValue(key: string) {
  try {
    if (process.env.EXPO_OS === 'web') return globalThis.localStorage?.getItem(key) ?? null;
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function setValue(key: string, value: string) {
  if (process.env.EXPO_OS === 'web') {
    if (!globalThis.localStorage) throw new Error('Browser storage is unavailable.');
    globalThis.localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function getGeminiDataConsent() {
  return (await getValue(DATA_CONSENT_KEY)) === 'accepted';
}

export async function saveGeminiDataConsent(accepted: boolean) {
  await setValue(DATA_CONSENT_KEY, accepted ? 'accepted' : 'declined');
}

export async function getPreferredAirlineCode() {
  return getValue(PREFERRED_AIRLINE_KEY);
}

export async function savePreferredAirlineCode(code: string) {
  await setValue(PREFERRED_AIRLINE_KEY, code);
}
