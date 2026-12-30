import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { AnalyticsTracker } from '@/components/analytics-tracker';
import { GeminiConsentGate } from '@/components/gemini-consent-gate';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <GeminiConsentGate>
      <>
        <AnalyticsTracker />
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'fade',
          }}
        />
      </>
    </GeminiConsentGate>
  );
}
