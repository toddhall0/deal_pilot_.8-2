export function addBusinessDays(start: Date, days: number): Date {
  const date = new Date(start);
  let added = 0;
  const step = days >= 0 ? 1 : -1;
  while (added !== days) {
    date.setDate(date.getDate() + step);
    const day = date.getDay();
    const isWeekend = day === 0 || day === 6;
    if (!isWeekend) added += step;
  }
  return date;
}

export function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  return value instanceof Date ? value : new Date(value);
}

export type CriticalDateInputs = {
  effectiveDate: Date;
  titleReviewDays?: number | null;
  feasibilityDays?: number | null;
  entitlementDays?: number | null;
  closingDays?: number | null;
};

export function calculateCriticalDates(input: CriticalDateInputs) {
  const { effectiveDate } = input;
  return {
    titleReviewDeadline: input.titleReviewDays != null ? addBusinessDays(effectiveDate, input.titleReviewDays) : null,
    feasibilityPeriodEnd: input.feasibilityDays != null ? addBusinessDays(effectiveDate, input.feasibilityDays) : null,
    entitlementPeriodEnd: input.entitlementDays != null ? addBusinessDays(effectiveDate, input.entitlementDays) : null,
    closingDate: input.closingDays != null ? addBusinessDays(effectiveDate, input.closingDays) : null,
  };
}


