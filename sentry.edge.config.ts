import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,

  // Performance Monitoring
  tracesSampleRate: 0.1, // 10% of transactions in production

  beforeSend(event, hint) {
    // Filter out known development errors
    if (process.env.NODE_ENV === 'development') {
      return null;
    }

    return event;
  },
});
