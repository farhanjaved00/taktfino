import { describe, it, expect } from 'vitest';
import { date as d } from '../src/lib/dates';
import { mxVacationDays, mxAguinaldo, mxPrimaVacacional, mxFiniquito, mxMinimumWage, mxService } from '../src/tools/mx-labor';
import { brFeriasDays, brFerias, brAvos13, brDecimoTerceiro, brAvisoDays, brAvosFerias, brRescisao, brMinimumWage } from '../src/tools/br-labor';

describe('Mexico LFT', () => {
  it('vacaciones dignas table (Art. 76)', () => {
    expect([1, 2, 3, 4, 5, 6, 10, 11, 15, 16, 20, 21, 26, 31].map(mxVacationDays)).toEqual([12, 14, 16, 18, 20, 22, 22, 24, 24, 26, 26, 28, 30, 32]);
  });
  it('minimum wage 2026 (CONASAMI)', () => {
    expect(mxMinimumWage(2026)).toBe(315.04);
    expect(mxMinimumWage(2026, 'zlfn')).toBe(440.87);
    expect(mxMinimumWage(2030)).toBe(315.04); // latest known value until updated
  });
  it('aguinaldo: 15 days, proportional', () => {
    expect(mxAguinaldo({ daily: 500, on: d(2026, 6, 1) }).amount).toBe(7500);
    // started 1 Jul 2026 → 184 days → 7500 × 184/365
    const r = mxAguinaldo({ daily: 500, start: d(2026, 7, 1), on: d(2026, 12, 1) });
    expect(r.workedDays).toBe(184);
    expect(r.amount).toBe(3780.82);
  });
  it('prima vacacional 25 %', () => {
    expect(mxPrimaVacacional(400, 1)).toEqual({ days: 12, pay: 4800, prima: 1200 });
    expect(mxPrimaVacacional(400, 7).days).toBe(22);
  });
  it('service years', () => {
    expect(mxService(d(2022, 3, 1), d(2026, 11, 15))).toMatchObject({ years: 4, daysInCurrent: 260 });
  });
  it('finiquito and liquidación', () => {
    const r = mxFiniquito({ daily: 500, start: d(2022, 3, 1), end: d(2026, 11, 15), exit: 'despido' });
    expect(r.aguinaldo).toBe(6554.79);       // 500 × 15 × 319/365
    expect(r.vacation).toBe(7123.29);        // 20 days × 260/365 × 500
    expect(r.prima).toBe(1780.82);
    expect(r.indemnizacion).toBe(45000);     // 90 days
    expect(r.antiguedad).toBe(28273.97);     // 12 × 4.7123 years × 500 (cap 630.08 not reached)
    expect(r.veinte).toBe(0);
    const renuncia = mxFiniquito({ daily: 500, start: d(2022, 3, 1), end: d(2026, 11, 15), exit: 'renuncia' });
    expect(renuncia.antiguedad).toBe(0);     // < 15 years
    expect(renuncia.indemnizacion).toBe(0);
    expect(renuncia.total).toBe(renuncia.finiquito);
    const high = mxFiniquito({ daily: 2000, start: d(2010, 1, 1), end: d(2026, 1, 1), exit: 'renuncia' });
    expect(high.antigBase).toBe(630.08);     // capped at 2 × minimum wage
    expect(high.antiguedad).toBeGreaterThan(0); // ≥ 15 years
  });
});

describe('Brazil CLT', () => {
  it('minimum wage 2026', () => expect(brMinimumWage(2026)).toBe(1621));
  it('férias days by absences (Art. 130)', () => {
    expect([0, 5, 6, 14, 15, 23, 24, 32, 33].map(brFeriasDays)).toEqual([30, 30, 24, 24, 18, 18, 12, 12, 0]);
  });
  it('férias + 1/3 and abono', () => {
    expect(brFerias({ salary: 3000 })).toMatchObject({ pay: 3000, third: 1000, total: 4000 });
    const r = brFerias({ salary: 3000, soldDays: 10 });
    expect(r).toMatchObject({ rest: 20, pay: 2000, third: 666.67, abono: 1000, abonoThird: 333.33, total: 4000 });
  });
  it('13º avos (≥ 15 days per month)', () => {
    expect(brAvos13(d(2026, 3, 17), d(2026, 12, 31))).toBe(10); // March: 15 days → counts
    expect(brAvos13(d(2026, 3, 18), d(2026, 12, 31))).toBe(9);
    expect(brDecimoTerceiro(3600, 12)).toEqual({ months: 12, amount: 3600, firstInstallment: 1800 });
    expect(brDecimoTerceiro(3600, 7).amount).toBe(2100);
  });
  it('aviso prévio 30 + 3/ano, max 90', () => {
    expect([0, 1, 3, 20, 25].map(brAvisoDays)).toEqual([30, 33, 39, 90, 90]);
  });
  it('férias avos', () => {
    expect(brAvosFerias(d(2026, 2, 10), d(2026, 12, 29))).toBe(11);
    expect(brAvosFerias(d(2026, 2, 10), d(2026, 12, 23))).toBe(10);
  });
  it('rescisão sem justa causa (aviso indenizado, projected)', () => {
    const r = brRescisao({ salary: 3000, start: d(2023, 2, 10), end: d(2026, 11, 20), exit: 'sem_justa' });
    expect(r).toMatchObject({ years: 3, saldo: 2000, avisoDays: 39, aviso: 3900, avos13: 12, decimo: 3000, avosFerias: 11, feriasProp: 2750, terco: 916.67, fgts: 10800, multa: 4320 });
    expect(r.projected).toEqual(d(2026, 12, 29));
    expect(r.total).toBe(16886.67);
  });
  it('pedido de demissão, acordo, justa causa', () => {
    const base = { salary: 3000, start: d(2023, 2, 10), end: d(2026, 11, 20) };
    const p = brRescisao({ ...base, exit: 'pedido' });
    expect(p.aviso).toBe(0); expect(p.multa).toBe(0); expect(p.avos13).toBe(11);
    const a = brRescisao({ ...base, exit: 'acordo' });
    expect(a.aviso).toBe(1950); expect(a.multaPct).toBe(20);
    const j = brRescisao({ ...base, exit: 'justa', feriasVencidas: 1 });
    expect(j).toMatchObject({ decimo: 0, feriasProp: 0, feriasVenc: 3000, terco: 1000, multa: 0, total: 6000 });
  });
});

import { brFgts, nightMinutes, brAdicionalNoturno } from '../src/tools/br-labor';
describe('Brazil FGTS and adicional noturno', () => {
  it('FGTS 8 % incl. 13º, fines', () => {
    const r = brFgts({ salary: 3000, months: 12 });
    expect(r).toMatchObject({ monthly: 240, deposits: 3120, total: 3120, multa40: 1248, multa20: 624 });
    expect(brFgts({ salary: 3000, months: 6, with13: false }).deposits).toBe(1440);
    expect(brFgts({ salary: 1621, months: 1, apprentice: true, with13: false }).monthly).toBe(32.42);
  });
  it('night window 22–5', () => {
    expect(nightMinutes(22 * 60, 5 * 60)).toBe(420);
    expect(nightMinutes(18 * 60, 2 * 60)).toBe(240);
    expect(nightMinutes(8 * 60, 17 * 60)).toBe(0);
    expect(nightMinutes(0, 6 * 60)).toBe(300);
  });
  it('adicional noturno: 7 clock hours = 8 night hours', () => {
    const r = brAdicionalNoturno({ salary: 2200, start: 22 * 60, end: 5 * 60, shifts: 1 });
    expect(r).toMatchObject({ hourly: 10, clockHours: 7, nightHours: 8, adicional: 16, reduced: 12, total: 28 });
  });
});

import { nlVakantiegeld, nlVakantiedagen } from '../src/tools/nl-labor';
describe('Netherlands vakantiegeld', () => {
  it('8 % of gross, pro rata', () => {
    expect(nlVakantiegeld({ monthly: 3000 })).toEqual({ base: 36000, pct: 8, amount: 2880, perMonth: 240 });
    expect(nlVakantiegeld({ monthly: 3000, months: 6 }).amount).toBe(1440);
    expect(nlVakantiegeld({ monthly: 3000, pct: 5 }).pct).toBe(8); // never below the legal minimum
  });
  it('vakantiedagen = 4 × working time per week', () => {
    expect(nlVakantiedagen({ hoursPerWeek: 40, daysPerWeek: 5 })).toEqual({ hours: 160, days: 20 });
    expect(nlVakantiedagen({ hoursPerWeek: 24, daysPerWeek: 3, months: 6 })).toEqual({ hours: 48, days: 6 });
  });
});

import { ferienFor, nextFerien, rangeDays, kindDays, FERIEN_LANDS, sommer2028 } from '../src/tools/schulferien';
describe('Schulferien (KMK 2026/27)', () => {
  it('all 16 Länder, every summer present', () => {
    expect(FERIEN_LANDS.length).toBe(16);
    for (const l of FERIEN_LANDS) { expect(ferienFor(l).sommer.length).toBe(1); expect(sommer2028(l)).toBeTruthy(); }
  });
  it('KMK values', () => {
    expect(ferienFor('nw').sommer[0]).toEqual({ from: '2027-07-19', to: '2027-08-31' });
    expect(ferienFor('by').sommer[0]).toEqual({ from: '2027-08-02', to: '2027-09-13' });
    expect(ferienFor('he').weihnachten[0]).toEqual({ from: '2026-12-23', to: '2027-01-12' });
    expect(ferienFor('nw').winter).toEqual([]);
    expect(rangeDays(ferienFor('nw').sommer[0])).toBe(44);
    expect(kindDays('bw', 'herbst')).toBe(5); // 31.10. is unterrichtsfrei, not counted
  });
  it('next Ferien', () => {
    expect(nextFerien('nw', { y: 2026, m: 11, d: 28 })).toMatchObject({ kind: 'weihnachten', daysUntil: 25, running: false });
    expect(nextFerien('nw', { y: 2026, m: 12, d: 30 })).toMatchObject({ kind: 'weihnachten', running: true, daysUntil: 0 });
    expect(nextFerien('by', { y: 2027, m: 1, d: 10 })).toMatchObject({ kind: 'ostern', range: { from: '2027-02-08' } });
    expect(nextFerien('nw', { y: 2027, m: 9, d: 1 })).toBeNull();
  });
});
