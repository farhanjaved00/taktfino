/**
 * Brazil – CLT. Gross amounts (before INSS/IRRF), on the monthly salary the user enters.
 * - 13º salário (Lei 4.090/1962): 1/12 of the salary per month in which at least 15 days were worked.
 * - Férias (CLT Art. 130): 30 days with up to 5 unjustified absences, 24 (6–14), 18 (15–23), 12 (24–32), none above 32;
 *   paid with + 1/3 (CF Art. 7 XVII). Up to 1/3 of the days can be sold (abono pecuniário, Art. 143), also + 1/3.
 * - Aviso prévio (Lei 12.506/2011): 30 days + 3 per completed year of service, max. 90. Indemnified notice counts
 *   as time of service (projection) for 13º and férias.
 * - Rescisão: saldo de salário + aviso prévio + 13º proporcional + férias vencidas/proporcionais + 1/3 + multa FGTS.
 *   Sem justa causa: everything, FGTS fine 40 %. Acordo (Art. 484-A): half the indemnified notice, fine 20 %, rest full.
 *   Pedido de demissão: no paid notice, no fine (13º and proportional férias are due). Justa causa: only saldo de
 *   salário and férias vencidas + 1/3.
 */
import { type CalDate, addDays, addMonths, compare, daysInMonth, diffDays, addYears } from '../lib/dates';
import data from '../data/country-labor.json' with { type: 'json' };

export type BrExit = 'sem_justa' | 'pedido' | 'acordo' | 'justa';
const r2 = (n: number) => Math.round(n * 100) / 100;

export function brMinimumWage(year: number): number {
  const tbl = data.br.minimumWage as Record<string, number | { value: number }>;
  const ys = Object.keys(tbl).map(Number).filter((y) => y <= year).sort((a, b) => b - a);
  const v = tbl[String(ys[0] ?? Math.min(...Object.keys(tbl).map(Number)))];
  return typeof v === 'number' ? v : v.value;
}

export function brFeriasDays(absences: number): number {
  if (absences <= 5) return 30;
  if (absences <= 14) return 24;
  if (absences <= 23) return 18;
  if (absences <= 32) return 12;
  return 0;
}
export const BR_FERIAS_TABLE: [string, number][] = [['até 5', 30], ['6 a 14', 24], ['15 a 23', 18], ['24 a 32', 12], ['mais de 32', 0]];

export interface FeriasInput { salary: number; extras?: number; days?: number; absences?: number; soldDays?: number }
export function brFerias(i: FeriasInput) {
  const base = i.salary + (i.extras ?? 0);
  const entitled = i.days ?? brFeriasDays(i.absences ?? 0);
  const sold = Math.min(i.soldDays ?? 0, Math.floor(entitled / 3));
  const rest = entitled - sold;
  const pay = r2(base / 30 * rest);
  const third = r2(pay / 3);
  const abono = r2(base / 30 * sold);
  const abonoThird = r2(abono / 3);
  return { entitled, rest, sold, pay, third, abono, abonoThird, total: r2(pay + third + abono + abonoThird) };
}

/** 13º avos in the calendar year of `to`: months (from `from`, or January) with ≥ 15 days worked */
export function brAvos13(from: CalDate, to: CalDate): number {
  let n = 0;
  for (let m = 1; m <= to.m; m++) {
    const first = { y: to.y, m, d: 1 }, last = { y: to.y, m, d: daysInMonth(to.y, m) };
    const a = compare(from, first) > 0 ? from : first, b = compare(to, last) < 0 ? to : last;
    if (compare(a, b) <= 0 && diffDays(a, b) + 1 >= 15) n++;
  }
  return n;
}
export function brDecimoTerceiro(salary: number, months: number, extras = 0) {
  const m = Math.max(0, Math.min(12, Math.floor(months)));
  return { months: m, amount: r2((salary + extras) / 12 * m), firstInstallment: r2((salary + extras) / 12 * m / 2) };
}

/** Completed years and the start of the current acquisition period (período aquisitivo) */
export function brService(start: CalDate, end: CalDate) {
  let years = 0;
  while (compare(addYears(start, years + 1), addDays(end, 1)) <= 0) years++;
  return { years, periodStart: addYears(start, years) };
}
/** Férias avos in the current acquisition period: full months + 1 if the remaining days are ≥ 15 */
export function brAvosFerias(periodStart: CalDate, end: CalDate): number {
  let n = 0;
  while (n < 12 && compare(addDays(addMonths(periodStart, n + 1), -1), end) <= 0) n++;
  if (n < 12) { const restStart = addMonths(periodStart, n); if (compare(restStart, end) <= 0 && diffDays(restStart, end) + 1 >= 15) n++; }
  return Math.min(12, n);
}
export function brAvisoDays(completedYears: number): number { return 30 + 3 * Math.min(20, Math.max(0, completedYears)); }

export interface RescisaoInput {
  salary: number; start: CalDate; end: CalDate; exit: BrExit;
  /** Notice: indemnified (paid, projected) or worked */
  aviso?: 'indenizado' | 'trabalhado';
  /** Number of complete vacation periods not yet taken */
  feriasVencidas?: number;
  /** FGTS balance for the fine; if empty, estimated as 8 % of salary per month of service */
  fgtsBalance?: number;
}
export function brRescisao(i: RescisaoInput) {
  const s = brService(i.start, i.end);
  const exit = i.exit;
  const avisoMode = i.aviso ?? 'indenizado';
  const saldo = r2(i.salary / 30 * Math.min(30, i.end.d));
  const avisoDays = brAvisoDays(s.years);
  const avisoPaid = (exit === 'sem_justa' || exit === 'acordo') && avisoMode === 'indenizado';
  const aviso = avisoPaid ? r2(i.salary / 30 * avisoDays * (exit === 'acordo' ? 0.5 : 1)) : 0;
  const projected = avisoPaid ? addDays(i.end, exit === 'acordo' ? Math.floor(avisoDays / 2) : avisoDays) : i.end;
  const justa = exit === 'justa';
  // 13º: avos of the projected year; if the projection moves into the next year, the old year is complete (12/12).
  const avos13 = justa ? 0 : projected.y > i.end.y ? 12 + brAvos13({ y: projected.y, m: 1, d: 1 }, projected) : brAvos13(i.start, projected);
  const decimo = r2(i.salary / 12 * avos13);
  const sp = brService(i.start, projected);
  const extraVencidas = sp.years - s.years; // projection can complete another acquisition period
  const avosFerias = justa ? 0 : brAvosFerias(sp.periodStart, projected);
  const feriasProp = r2(i.salary / 12 * avosFerias);
  const vencidas = (i.feriasVencidas ?? 0) + (justa ? 0 : extraVencidas);
  const feriasVenc = r2(i.salary * vencidas);
  const terco = r2((feriasProp + feriasVenc) / 3);
  const monthsService = Math.max(0, Math.round(diffDays(i.start, i.end) / 30.4375));
  const fgts = i.fgtsBalance ?? r2(i.salary * 0.08 * monthsService);
  const multaPct = exit === 'sem_justa' ? 40 : exit === 'acordo' ? 20 : 0;
  const multa = r2(fgts * multaPct / 100);
  const total = r2(saldo + aviso + decimo + feriasProp + feriasVenc + terco + multa);
  return { years: s.years, saldo, avisoDays, aviso, projected, avos13, decimo, avosFerias, feriasProp, vencidas, feriasVenc, terco, fgts: r2(fgts), fgtsEstimated: i.fgtsBalance == null, multaPct, multa, total };
}

/**
 * FGTS (Lei 8.036/1990, art. 15): the employer deposits 8 % of the monthly remuneration (2 % for apprentices),
 * also on the 13º salário. The balance earns 3 % a.a. + TR and a share of the fund's profit – not modelled here.
 * Fine on dismissal (art. 18): 40 % sem justa causa, 20 % in an acordo (CLT 484-A).
 */
export function brFgts(i: { salary: number; months: number; with13?: boolean; apprentice?: boolean; balance?: number }) {
  const rate = i.apprentice ? 0.02 : 0.08;
  const monthly = r2(i.salary * rate);
  const years13 = i.with13 === false ? 0 : Math.floor(i.months / 12) + (i.months % 12) / 12;
  const deposits = r2(monthly * i.months + monthly * years13);
  const total = r2((i.balance ?? 0) + deposits);
  return { rate, monthly, deposits, total, multa40: r2(total * 0.4), multa20: r2(total * 0.2) };
}

/**
 * Adicional noturno, urban workers (CLT art. 73): work between 22:00 and 05:00 is paid with at least + 20 %, and the
 * night hour counts 52 min 30 s (so 7 clock hours = 8 paid hours). Clock times in minutes from midnight.
 */
export function nightMinutes(start: number, end: number): number {
  const e = end <= start ? end + 1440 : end;
  let n = 0;
  for (const [a, b] of [[-120, 300], [1320, 1740], [2760, 3180]]) n += Math.max(0, Math.min(e, b) - Math.max(start, a));
  return n;
}
export function brAdicionalNoturno(i: { salary: number; divisor?: number; start: number; end: number; shifts: number; pct?: number }) {
  const hourly = i.salary / (i.divisor ?? 220);
  const clock = nightMinutes(i.start, i.end) / 60 * i.shifts;
  const fict = clock * 60 / 52.5;
  const pct = (i.pct ?? 20) / 100;
  const adicional = r2(fict * hourly * pct);
  const reduced = r2((fict - clock) * hourly * (1 + pct));
  return { hourly: r2(hourly), clockHours: r2(clock), nightHours: r2(fict), adicional, reduced, total: r2(adicional + reduced) };
}
