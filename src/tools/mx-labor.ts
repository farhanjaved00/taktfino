/**
 * Mexico – Ley Federal del Trabajo (LFT). Gross amounts (before ISR), using the daily salary the user enters.
 * - Vacaciones (Art. 76, reform "vacaciones dignas", in force 1 Jan 2023): 12 days after year 1, +2 per year up to 20
 *   (year 5); from year 6, +2 for every 5 years of service (6–10: 22, 11–15: 24, 16–20: 26 …).
 * - Prima vacacional (Art. 80): at least 25 % of the salary for the vacation days.
 * - Aguinaldo (Art. 87): at least 15 days of salary, paid before 20 Dec; proportional to the time worked in the year.
 * - Finiquito: salary owed + proportional aguinaldo + unused/proportional vacation + its prima vacacional.
 * - Liquidación (despido injustificado) adds: indemnización constitucional of 3 months (Art. 48/50 III: 90 days),
 *   optionally 20 days per year (Art. 50 II), and prima de antigüedad (Art. 162: 12 days per year, salary capped at
 *   2× the minimum wage of the zone, Art. 485/486). On voluntary resignation the prima de antigüedad is only owed
 *   after 15 or more years of service (Art. 162 III).
 */
import { type CalDate, compare, diffDays, addYears } from '../lib/dates';
import data from '../data/country-labor.json' with { type: 'json' };

export type MxZone = 'general' | 'zlfn';
export type MxExit = 'renuncia' | 'despido';

export function mxMinimumWage(year: number, zone: MxZone = 'general'): number {
  const tbl = data.mx.minimumWage as Record<string, { general: number; zlfn: number }>;
  const ys = Object.keys(tbl).map(Number).filter((y) => y <= year).sort((a, b) => b - a);
  return tbl[String(ys[0] ?? Math.min(...Object.keys(tbl).map(Number)))][zone];
}

/** Vacation days for the n-th year of service (n = 1 for the first year) */
export function mxVacationDays(serviceYear: number): number {
  const n = Math.max(1, Math.floor(serviceYear));
  if (n <= 5) return 12 + 2 * (n - 1);
  return 22 + 2 * Math.floor((n - 6) / 5);
}

export const MX_VACATION_TABLE: [string, number][] = [
  ['1', 12], ['2', 14], ['3', 16], ['4', 18], ['5', 20], ['6–10', 22], ['11–15', 24], ['16–20', 26], ['21–25', 28], ['26–30', 30], ['31–35', 32],
];

const r2 = (n: number) => Math.round(n * 100) / 100;
/** Days from a to b, both inclusive */
const incl = (a: CalDate, b: CalDate) => diffDays(a, b) + 1;

export interface AguinaldoInput { daily: number; days?: number; start?: CalDate; on: CalDate }
/** Aguinaldo for the calendar year of `on`: full if employed the whole year, else proportional (days worked / 365). */
export function mxAguinaldo(i: AguinaldoInput) {
  const days = i.days ?? 15;
  const jan1 = { y: i.on.y, m: 1, d: 1 }, dec31 = { y: i.on.y, m: 12, d: 31 };
  const from = i.start && compare(i.start, jan1) > 0 ? i.start : jan1;
  const worked = compare(from, dec31) > 0 ? 0 : Math.min(365, incl(from, dec31));
  const full = i.daily * days;
  return { full: r2(full), workedDays: worked, amount: r2(full * worked / 365) };
}
/** Proportional aguinaldo up to an exit date */
export function mxAguinaldoUntil(daily: number, start: CalDate, end: CalDate, days = 15) {
  const jan1 = { y: end.y, m: 1, d: 1 };
  const from = compare(start, jan1) > 0 ? start : jan1;
  const worked = Math.min(365, incl(from, end));
  return { workedDays: worked, amount: r2(daily * days * worked / 365) };
}

export function mxPrimaVacacional(daily: number, serviceYear: number, pct = 25) {
  const days = mxVacationDays(serviceYear);
  const pay = daily * days;
  return { days, pay: r2(pay), prima: r2(pay * pct / 100) };
}

/** Completed years of service and the fraction of the current service year */
export function mxService(start: CalDate, end: CalDate) {
  let years = 0;
  while (compare(addYears(start, years + 1), end) <= 0) years++;
  const anniv = addYears(start, years);
  const daysInCurrent = diffDays(anniv, end) + 1;
  return { years, daysInCurrent, exact: years + daysInCurrent / 365 };
}

export interface FiniquitoInput {
  daily: number; start: CalDate; end: CalDate; exit: MxExit;
  /** Days of salary still owed in the last period */
  owedDays?: number;
  /** Vacation days already taken in the current service year */
  vacationTaken?: number;
  /** Vacation days still pending from earlier years */
  vacationPending?: number;
  aguinaldoDays?: number; primaPct?: number; zone?: MxZone;
  /** Add 20 days per year (Art. 50 II) to a liquidación */
  twentyDays?: boolean;
}
export function mxFiniquito(i: FiniquitoInput) {
  const s = mxService(i.start, i.end);
  const pct = i.primaPct ?? 25;
  const salary = r2(i.daily * (i.owedDays ?? 0));
  const ag = mxAguinaldoUntil(i.daily, i.start, i.end, i.aguinaldoDays ?? 15);
  const entitlement = mxVacationDays(s.years + 1);
  const propDays = Math.max(0, entitlement * Math.min(s.daysInCurrent, 365) / 365 - (i.vacationTaken ?? 0)) + (i.vacationPending ?? 0);
  const vacation = r2(i.daily * propDays);
  const prima = r2(vacation * pct / 100);
  const finiquito = r2(salary + ag.amount + vacation + prima);
  const cap = 2 * mxMinimumWage(i.end.y, i.zone ?? 'general');
  const antigBase = Math.min(i.daily, cap);
  const antigOwed = i.exit === 'despido' || s.years >= 15;
  const antiguedad = antigOwed ? r2(12 * s.exact * antigBase) : 0;
  const indemnizacion = i.exit === 'despido' ? r2(90 * i.daily) : 0;
  const veinte = i.exit === 'despido' && i.twentyDays ? r2(20 * s.exact * i.daily) : 0;
  const total = r2(finiquito + antiguedad + indemnizacion + veinte);
  return { service: s, salary, aguinaldo: ag.amount, aguinaldoDays: ag.workedDays, vacationDays: r2(propDays), vacation, prima, finiquito, antiguedad, antigBase: r2(antigBase), indemnizacion, veinte, total };
}
