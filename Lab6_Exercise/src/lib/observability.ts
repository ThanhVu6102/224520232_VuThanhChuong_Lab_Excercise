import * as Sentry from "@sentry/react";

export interface WebVitalMetric {
  name: "LCP" | "INP" | "CLS";
  value: number;
}

export const CORE_WEB_VITAL_BUDGETS: Record<WebVitalMetric["name"], number> = {
  LCP: 2500,
  INP: 200,
  CLS: 0.1,
};

export function initObservability(): boolean {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return false;

  Sentry.init({
    dsn,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 1.0,
    tracePropagationTargets: ["localhost", /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/],
  });

  return true;
}

export function trackCoreWebVitals(metric: WebVitalMetric): boolean {
  const unit = metric.name === "CLS" ? "none" : "millisecond";
  Sentry.setMeasurement(metric.name, metric.value, unit);
  return metric.value <= CORE_WEB_VITAL_BUDGETS[metric.name];
}
