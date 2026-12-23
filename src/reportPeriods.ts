export interface MonthlyDateRange {
  start: string;
  end: string;
}

/** Select whole calendar months ending at the latest available sample. */
export function getMonthlyDateRange(months: readonly string[], length: number): MonthlyDateRange {
  const availableMonths = months
    .filter(month => /^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    .sort();
  if (!availableMonths.length || !Number.isInteger(length) || length < 1) {
    return { start: "", end: "" };
  }

  const latest = availableMonths[availableMonths.length - 1];
  const [year, month] = latest.split("-").map(Number);
  const firstDay = new Date(0);
  firstDay.setUTCFullYear(year, month - length, 1);
  firstDay.setUTCHours(0, 0, 0, 0);
  const lastDay = new Date(0);
  lastDay.setUTCFullYear(year, month, 0);
  lastDay.setUTCHours(0, 0, 0, 0);
  const requestedStart = firstDay.toISOString().slice(0, 10);
  const availableStart = `${availableMonths[0]}-01`;

  return {
    start: requestedStart < availableStart ? availableStart : requestedStart,
    end: lastDay.toISOString().slice(0, 10)
  };
}
