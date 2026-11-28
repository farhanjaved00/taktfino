/**
 * School holidays (Schulferien) per Bundesland from the official KMK calendar (src/data/schulferien.json).
 * Dates are the first and last Ferientag. Entries marked `unterrichtsfrei` are printed in italics by KMK
 * (school-free days, not formally Ferien in that Land).
 */
import data from '../data/schulferien.json' with { type: 'json' };
import { type CalDate, parseISO, diffDays, compare } from '../lib/dates';

export type FerienKind = 'herbst' | 'weihnachten' | 'winter' | 'ostern' | 'pfingsten' | 'sommer';
export const FERIEN_KINDS: FerienKind[] = ['herbst', 'weihnachten', 'winter', 'ostern', 'pfingsten', 'sommer'];
export const FERIEN_NAMES: Record<FerienKind, string> = {
  herbst: 'Herbstferien', weihnachten: 'Weihnachtsferien', winter: 'Winterferien', ostern: 'Oster-/Frühjahrsferien', pfingsten: 'Himmelfahrt/Pfingsten', sommer: 'Sommerferien',
};
export interface FerienRange { from: string; to: string; unterrichtsfrei?: boolean }
type Year = Record<string, Record<FerienKind, FerienRange[]>>;
const YEAR = (data.years as Record<string, Year>)[data.schoolYear];

export const SCHOOL_YEAR = data.schoolYear;
export const FERIEN_SOURCE = data.source;
export const FERIEN_LANDS = Object.keys(YEAR);
export const movableDays = (land: string) => (data.movableDays as Record<string, number>)[land] ?? 0;
export const ferienFor = (land: string) => YEAR[land];
export const sommer2028 = (land: string) => (data.sommer as Record<string, Record<string, FerienRange>>)['2028'][land];

/** Calendar days of a range, both ends included */
export const rangeDays = (r: FerienRange) => diffDays(parseISO(r.from)!, parseISO(r.to)!) + 1;
/** All proper Ferien days of one kind (unterrichtsfrei single days excluded) */
export const kindDays = (land: string, kind: FerienKind) => YEAR[land][kind].filter((r) => !r.unterrichtsfrei).reduce((a, r) => a + rangeDays(r), 0);

export interface NextFerien { kind: FerienKind; range: FerienRange; daysUntil: number; running: boolean }
/** The Ferien currently running or the next ones to start on/after `today` */
export function nextFerien(land: string, today: CalDate): NextFerien | null {
  const all = FERIEN_KINDS.flatMap((kind) => YEAR[land][kind].filter((r) => !r.unterrichtsfrei && rangeDays(r) > 1).map((range) => ({ kind, range })))
    .sort((a, b) => a.range.from.localeCompare(b.range.from));
  for (const x of all) {
    const from = parseISO(x.range.from)!, to = parseISO(x.range.to)!;
    if (compare(to, today) < 0) continue;
    const running = compare(from, today) <= 0;
    return { ...x, running, daysUntil: running ? 0 : diffDays(today, from) };
  }
  return null;
}
