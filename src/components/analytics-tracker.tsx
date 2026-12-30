import { useEffect, useState } from 'react';
import { usePathname } from 'expo-router';
import {
  initializeUsageAnalytics,
  subscribeUsageAnalyticsConsent,
  trackPageView,
} from '@/lib/analytics';

export function AnalyticsTracker() {
  const pathname = usePathname();
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeUsageAnalyticsConsent((value) => {
      if (active) setAccepted(value);
    });
    void initializeUsageAnalytics().then((value) => {
      if (active) setAccepted(value);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (accepted) trackPageView(pathname);
  }, [accepted, pathname]);

  return null;
}
