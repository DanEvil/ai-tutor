'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    tracesSampleRate: 1.0,
    debug: process.env.NODE_ENV === 'development',
    replaysOnErrorSampleRate: 1.0,
    replaysSessionSampleRate: 0.1,
    integrations: [
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
      Sentry.browserTracingIntegration(),
    ],
    beforeSend(event, hint) {
      // Filter out development errors
      if (process.env.NODE_ENV === 'development') {
        return null;
      }
      
      // Filter out known harmless errors
      const error = hint.originalException;
      if (error instanceof Error) {
        // Ignore network errors
        if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
          return null;
        }
        // Ignore ResizeObserver loop errors
        if (error.message.includes('ResizeObserver loop')) {
          return null;
        }
      }
      
      return event;
    },
  });
}

export function SentryProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Sentry is initialized above at module level
    // This component exists to provide a clean React integration point
  }, []);

  return <>{children}</>;
}

export function register() {
  // Client-side registration (called by Next.js automatically)
  if (SENTRY_DSN) {
    // Already initialized above
  }
}