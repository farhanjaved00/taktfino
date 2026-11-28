/**
 * Netherlands – vakantiegeld and wettelijke vakantiedagen.
 * - Vakantiegeld (Wet minimumloon en minimumvakantiebijslag, art. 15): at least 8 % of the gross wage earned in the
 *   holiday-pay year (usually June–May). Above 3× the minimum wage a lower amount may be agreed in writing.
 * - Vakantiedagen (BW 7:634): at least 4× the agreed working time per week (hours or days).
 */
const r2 = (n: number) => Math.round(n * 100) / 100;

export function nlVakantiegeld(i: { monthly: number; months?: number; pct?: number }) {
  const months = Math.max(0, Math.min(12, i.months ?? 12));
  const pct = Math.max(8, i.pct ?? 8);
  const base = i.monthly * months;
  return { base: r2(base), pct, amount: r2(base * pct / 100), perMonth: r2(i.monthly * pct / 100) };
}
export function nlVakantiedagen(i: { hoursPerWeek: number; daysPerWeek: number; months?: number }) {
  const f = Math.max(0, Math.min(12, i.months ?? 12)) / 12;
  return { hours: r2(4 * i.hoursPerWeek * f), days: r2(4 * i.daysPerWeek * f) };
}
