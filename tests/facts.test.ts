/** The fact checker that guards AI drafts (scripts/lib/facts.ts) – and every published German page must pass it. */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { checkFacts, factsFor, deHolidays, countsPerLand, keywordStuffing } from '../scripts/lib/facts';

const brief = { keyword: 'feiertage 2027', title: 'Feiertage 2027' };

describe('fact checker', () => {
  it('checks minimum wages in tables whose header says Mindestlohn', () => {
    const b = { keyword: 'minijob 2027', title: 'Minijob 2027' };
    const table = (w: string) => `| Jahr | Mindestlohn | Minijob-Grenze |\n|---|---|---|\n| 2026 | ${w} | 603 € |\n| 2027 | 14,60 € | 633 € |`;
    expect(checkFacts(table('12,41 €'), b).some((i) => i.includes('Mindestlohn 12,41'))).toBe(true);
    expect(checkFacts(table('13,90 €'), b)).toEqual([]);
  });
  it('knows the 2027 facts', () => {
    const h = deHolidays(2027);
    expect(h.filter((x) => x.full.length === 16)).toHaveLength(9);
    expect(h.find((x) => x.key === 'reformationstag')!.full.sort()).toEqual(['bb', 'hb', 'hh', 'mv', 'ni', 'sh', 'sn', 'st', 'th']);
    expect(countsPerLand(2027).st.full).toBe(11);
    expect(factsFor({ ...brief, tool: 'workdays' })).toContain('Bundesweit gelten genau 9 Feiertage');
  });
  it('catches the errors of the first AI draft', () => {
    const bad = [
      '## Bundesweite Feiertage 2027', '| Feiertag | Datum | Wochentag |', '| --- | --- | --- |', '| Fronleichnam | 27.5.2027 | Donnerstag |', '',
      '| Feiertag | Datum | Wochentag | Bundesländer |', '| --- | --- | --- | --- |', '| Reformationstag | 31.10.2027 | Sonntag | BB, MV, SN, ST, SH, TH |',
      '| Allerheiligen | 2.11.2027 | Montag | BW, BY, NW, RP, SL |', '',
      '| Bundesland | Anzahl Feiertage |', '| --- | --- |', '| Sachsen-Anhalt | 12 |', '| Schleswig-Holstein | 9 |', '',
      'Neujahr ist am 1.1.2027, einem Samstag.', 'Es gibt zehn bundesweite Feiertage.',
      '- **Schweiz:** Neben bundesweiten Feiertagen wie Karfreitag gibt es kantonale Feiertage.',
      'Der Mindestlohn beträgt 2027 14,20 € pro Stunde.', '2027 hat 53 Kalenderwochen.',
    ].join('\n');
    const issues = checkFacts(bad, brief).join('\n');
    for (const s of ['Fronleichnam steht', 'es fehlen HB, HH, NI', 'Allerheiligen“ ist 1.11.2027', 'Sachsen-Anhalt hat 2027 11', 'Schleswig-Holstein hat 2027 10',
      'ist Freitag, nicht Samstag', '9 bundesweite Feiertage', 'Schweiz', 'Mindestlohn 14,20', '2027 hat 52']) expect(issues).toContain(s);
  });
  it('accepts correct statements', () => {
    const good = [
      '| Feiertag | Datum | Wochentag | Bundesländer |', '| --- | --- | --- | --- |',
      '| Reformationstag | 31.10.2027 | Sonntag | BB, HB, HH, MV, NI, SN, ST, SH, TH |',
      '| Fronleichnam | 27.5.2027 | Donnerstag | BW, BY, HE, NW, RP, SL; teilweise SN, TH |', '',
      'Bundesweit gelten 9 bundesweite Feiertage. Der Mindestlohn steigt 2027 auf 14,60 € pro Stunde.',
      'Welche Jahre haben 53 Kalenderwochen? 2026 hat 53 Kalenderwochen.',
    ].join('\n');
    expect(checkFacts(good, brief)).toEqual([]);
  });
});

describe('second draft (Brückentage 2027)', () => {
  const b = { keyword: 'brückentage 2027', title: 'Brückentage 2027' };
  it('catches wrong free-day spans', () => {
    const t = ['| Zeitraum | Feiertag |', '| --- | --- |', '| 28. März – 1. April | Ostern |', '| 1. – 4. Januar 2027 | Neujahr |', '| 8. – 10. März 2027 | Int. Frauentag |'].join('\n');
    expect(checkFacts(t, b)).toHaveLength(3);
  });
  it('accepts correct spans and bridge-day lines', () => {
    const t = ['| Zeitraum | Feiertag |', '| --- | --- |', '| 6.–9. Mai 2027 | Christi Himmelfahrt |', '| 26.–29. März | Ostern |', '',
      '- Freitag, 7. Mai 2027 (nach Christi Himmelfahrt)', 'Vom 27. bis 30. Mai haben Sie nach Fronleichnam frei.'].join('\n');
    expect(checkFacts(t, b)).toEqual([]);
  });
  it('flags keyword stuffing', () => {
    expect(keywordStuffing('**NRW (brückentage 2027 nrw):** Die Brückentage …', ['brückentage 2027 nrw'])).toHaveLength(1);
    expect(keywordStuffing('Die Brückentage 2027 in NRW sind …', ['brückentage 2027 nrw'])).toEqual([]);
    // capitalised in the text but written lower-case in the keyword list, still inside quotes
    expect(keywordStuffing('Im Alltag heißt es „Urlaub auszahlen bei Kündigung“ dazu.', ['urlaub auszahlen bei kündigung'])).toHaveLength(1);
    expect(keywordStuffing('Im Alltag spricht man vom Auszahlen des Urlaubs bei Kündigung.', ['urlaub auszahlen bei kündigung'])).toEqual([]);
  });
});

describe('calendar days (not holidays)', () => {
  it('computes them from Easter and fixed rules', async () => {
    const { specialDays } = await import('../scripts/lib/facts');
    const d = Object.fromEntries(specialDays(2027).map((x) => [x.key, x.date]));
    expect(d.rosenmontag).toBe('2027-02-08');
    expect(d.muttertag).toBe('2027-05-09');
    expect(d['advent-1']).toBe('2027-11-28');
    expect(d.totensonntag).toBe('2027-11-21');
    expect(d['zeitumstellung-maerz']).toBe('2027-03-28');
    expect(d['zeitumstellung-oktober']).toBe('2027-10-31');
  });
  it('recomputes worked examples and flags table placeholders', () => {
    const b = { keyword: 'wie viele wochen hat ein jahr', title: 'Wie viele Wochen hat ein Jahr?' };
    const bad = ['- Monatslohn berechnen: 13,90 € × 37,5 Stunden × 4,33 Wochen ≈ 2.255,44 € brutto pro Monat', '',
      '| Jahr | Tage insgesamt | ISO-Kalenderwochen |', '|---|:---:|:---:|', '| 2027 | Nicht angegeben | Nicht angegeben |'].join('\n');
    const issues = checkFacts(bad, b).join('\n');
    expect(issues).toContain('Rechenfehler');
    expect(issues).toContain('Platzhalter');
    const good = ['- 37,5 Stunden pro Woche × 52 ÷ 12 = 162,5 Stunden im Monat', '- 162,5 Stunden × 13,90 € = 2.258,75 € brutto pro Monat',
      '- 3 × 4,33 ≈ 13 Wochen', '- 30 ÷ 12 × 6 volle Monate = **15 Urlaubstage**', '7 Stunden + 0,4 × 60 = 24 Minuten', '',
      '| Jahr | Tage insgesamt | ISO-Kalenderwochen |', '|---|:---:|:---:|', '| 2027 | 365 | 52 |'].join('\n');
    expect(checkFacts(good, b)).toEqual([]);
  });
  it('flags a wrong date for them', () => {
    const b = { keyword: 'wann ist muttertag 2027', title: 'Muttertag 2027' };
    expect(checkFacts('Der Muttertag ist 2027 am 16. Mai.', b).join()).toContain('Muttertag');
    expect(checkFacts('Der Muttertag ist 2027 am Sonntag, 9. Mai.', b)).toEqual([]);
  });
  it('checks that a Summe row adds up the rows above it', () => {
    const table = (sum: string) => ['| Tag | Arbeitszeit | Gearbeitete Stunden |', '|---|---|---|', '| Montag | 07:30–16:00 | 8,5 |',
      '| Dienstag | 09:00–17:15 | 8,0 |', '| Mittwoch | 10:00–18:00 | 8,0 |', '| Donnerstag | 08:45–15:45 | 6,5 |', '| Freitag | 06:45–13:45 | 6,0 |',
      `| **Summe** | | **${sum}** |`].join('\n');
    expect(checkFacts(table('40,0'), brief).join()).toContain('Summe falsch in Spalte „Gearbeitete Stunden“: die Zeilen ergeben 37,0, nicht 40,0');
    expect(checkFacts(table('37,0'), brief)).toEqual([]);
    // a column with units or text is never judged
    expect(checkFacts(['| Woche | Tage |', '|---|---|', '| A | 3 Tage |', '| B | 2 Tage |', '| Summe | 9 |'].join('\n'), brief)).toEqual([]);
  });
});

describe('surcharge rates and monthly workdays (Dec 2026 drafts)', () => {
  const b = { keyword: 'feiertagszuschlag', title: 'Feiertagszuschlag' };
  it('flags 125 % for Christmas or 1 May', () => {
    const bad = ['| Tag | Max. steuerfreier Zuschlag |', '| --- | --- |', '| 25. Dezember (Weihnachten) | 125 % |', '',
      'Für 1./2. Weihnachtstag sind Zuschläge bis 125 % steuerfrei.'].join('\n');
    expect(checkFacts(bad, b).filter((i) => i.includes('§ 3b'))).toHaveLength(2);
    const good = ['| Tag | Max. steuerfreier Zuschlag |', '| --- | --- |', '| 25. Dezember (Weihnachten) | 150 % |', '| Neujahr | 125 % |', '',
      'Steuerfrei sind 125 % an Feiertagen und 150 % am 1. Mai und an Weihnachten.'].join('\n');
    expect(checkFacts(good, b)).toEqual([]);
  });
  it('checks the workdays of a named month', () => {
    const bad = ['Im Dezember 2026 sind es insgesamt 23 tatsächliche Arbeitstage.', '',
      '| Monat | Arbeitstage | Beispieljahr 2026 |', '| --- | --- | --- |', '| Mai | 20 | |'].join('\n');
    expect(checkFacts(bad, b)).toHaveLength(2);
    const good = ['Im Dezember 2026 sind es 22 Arbeitstage.', 'Der November 2026 hat 21 Arbeitstage, in Sachsen 20.',
      'Im Dezember 2026 gibt es von Montag bis Freitag 23 Arbeitstage.', 'Sie arbeiten im Dezember 2026 an 19 Arbeitstagen.', '',
      '| Monat 2026 | Mo–Fr | Arbeitstage |', '| --- | --- | --- |', '| Mai | 21 | 18 |', '| Juni | 22 | 21 |'].join('\n');
    expect(checkFacts(good, b)).toEqual([]);
  });
});

describe('published German pages pass the fact check', () => {
  for (const type of ['articles', 'regions', 'tools']) {
    const dir = path.join('src/content', type, 'de');
    for (const f of fs.readdirSync(dir)) {
      const raw = fs.readFileSync(path.join(dir, f), 'utf8');
      if (!/^reviewed: true$/m.test(raw)) continue; // drafts may still be wrong – they are noindex
      it(`${type}/de/${f}`, () => {
        const b = { keyword: raw.match(/^keyword: "?(.*?)"?$/m)![1], title: raw.match(/^title: "?(.*?)"?$/m)![1] };
        expect(checkFacts(raw.split(/^---$/m).slice(2).join('---'), b)).toEqual([]);
      });
    }
  }
  it('runs', () => expect(true).toBe(true));
});
