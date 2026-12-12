import {
  FunnelCounterMap,
  FUNNEL_EVENT_NAMES,
  createEmptyFunnelCounters,
  getRecordedFunnelCounters
} from './analytics';

export interface FunnelRateMetric {
  numerator: number;
  denominator: number;
  ratePct: number | null;
  status: 'measured' | 'insufficient_data';
}

export interface ConversionFunnelReport {
  counters: FunnelCounterMap;
  metrics: {
    visitorToRegistrationRate: FunnelRateMetric;
    registrationToTripRate: FunnelRateMetric;
    freeToPaidRate: FunnelRateMetric;
    trialToPaidRate: FunnelRateMetric;
    cancellationRate: FunnelRateMetric;
  };
  totalRecordedEvents: number;
}

function computeRate(numerator: number, denominator: number): FunnelRateMetric {
  const safeNum = Number.isFinite(numerator) && numerator > 0 ? numerator : 0;
  const safeDenom = Number.isFinite(denominator) && denominator > 0 ? denominator : 0;

  if (safeDenom === 0) {
    return {
      numerator: safeNum,
      denominator: 0,
      ratePct: null,
      status: 'insufficient_data'
    };
  }

  const pct = Math.round(((safeNum / safeDenom) * 100) * 100) / 100;
  return {
    numerator: safeNum,
    denominator: safeDenom,
    ratePct: pct,
    status: 'measured'
  };
}

/**
 * Builds the observed Phase 5 conversion funnel report from real counters.
 * Returns null ratePct ('insufficient_data') whenever a denominator is 0;
 * never generates placeholder or fabricated percentages.
 */
export function computeConversionFunnelReport(
  inputCounters?: Partial<FunnelCounterMap>
): ConversionFunnelReport {
  const observed = inputCounters
    ? { ...createEmptyFunnelCounters(), ...inputCounters }
    : getRecordedFunnelCounters();

  const totalRecordedEvents = FUNNEL_EVENT_NAMES.reduce(
    (sum, name) => sum + (Number.isFinite(observed[name]) && observed[name] > 0 ? observed[name] : 0),
    0
  );

  return {
    counters: observed,
    metrics: {
      visitorToRegistrationRate: computeRate(
        observed.registration_completed,
        observed.homepage_view
      ),
      registrationToTripRate: computeRate(
        observed.first_trip_created,
        observed.registration_completed
      ),
      freeToPaidRate: computeRate(
        observed.payment_succeeded,
        observed.registration_completed
      ),
      trialToPaidRate: computeRate(
        observed.payment_succeeded,
        observed.trial_started
      ),
      cancellationRate: computeRate(
        observed.subscription_cancelled,
        observed.payment_succeeded
      )
    },
    totalRecordedEvents
  };
}
