# Taktfino – Website Overview

**URL:** https://taktfino.com · **Language live:** German (`/de/`) · **Stand:** 26 Nov 2026
Free online calculators for working time, hours, wages and dates for Germany, Austria and Switzerland. All calculations run in the browser; nothing is sent to a server.

---

## 1. Site structure

```
taktfino.com/                  → 301 to /de/ (while only German is live)
└── /de/                       Home: all tools by category
    ├── /de/<tool>/            15 calculators
    │   └── /de/arbeitstage-rechner/<bundesland>/   16 Bundesland pages
    ├── /de/arbeitszeit/       category: Arbeitszeit (+ its articles)
    ├── /de/lohn-gehalt/       category: Lohn & Gehalt (+ its articles)
    ├── /de/datum/             category: Datum (+ its articles)
    ├── /de/ratgeber/          all guides
    └── legal & info pages
```

**52 indexable pages** in the sitemap (`/sitemap-index.xml` → `/sitemaps/de.xml`). Not in the sitemap (noindex): search, history (Verlauf), Impressum, 404.

## 2. Calculators (15)

| Tool | URL | Main keyword |
| --- | --- | --- |
| Arbeitszeitrechner | `/de/arbeitszeitrechner/` | arbeitszeitrechner |
| Stundenrechner | `/de/stundenrechner/` | stundenrechner |
| Arbeitstage-Rechner | `/de/arbeitstage-rechner/` | arbeitstage rechner |
| Stundenlohnrechner | `/de/stundenlohnrechner/` | stundenlohnrechner |
| Überstundenrechner | `/de/ueberstundenrechner/` | überstundenrechner |
| Tage-Rechner | `/de/tage-rechner/` | tage rechner |
| Alter berechnen | `/de/alter-berechnen/` | alter berechnen |
| Kalenderwoche | `/de/kalenderwoche/` | kalenderwoche |
| Minuten in Stunden | `/de/minuten-in-stunden/` | minuten in stunden |
| Stundenzettel (PDF & Excel) | `/de/stundenzettel/` | stundenzettel |
| Kündigungsfrist (§ 622 BGB) | `/de/kuendigungsfrist-rechner/` | kündigungsfrist |
| Zuschlagsrechner (§ 3b EStG) | `/de/zuschlagsrechner/` | zuschläge steuerfrei |
| Mutterschutz-Rechner | `/de/mutterschutz-rechner/` | mutterschutz rechner |
| Elternzeit-Rechner | `/de/elternzeit-rechner/` | elternzeit rechner |
| Urlaubsrechner | `/de/urlaubsrechner/` | urlaubsrechner |

Every tool page has: the calculator, a short answer, explanation, examples/tables, FAQ (FAQPage schema), sources, related tools and guides.

## 3. Bundesland pages (16)

`/de/arbeitstage-rechner/<land>/` – "Feiertage & Arbeitstage <Land> 2026/2027": holidays, workday count per year, monthly table, calculator preset to that Land.

Baden-Württemberg · Bayern · Berlin · Brandenburg · Bremen · Hamburg · Hessen · Mecklenburg-Vorpommern · Niedersachsen · Nordrhein-Westfalen · Rheinland-Pfalz · Saarland · Sachsen · Sachsen-Anhalt · Schleswig-Holstein · Thüringen

Years roll over automatically every 2 January (`roll-regions.yml`).

## 4. Guides / articles (11, growing ~3 per week)

| Title | URL |
| --- | --- |
| Wie viele Arbeitstage hat ein Jahr? 2026 & 2027 | `/de/arbeitszeit/arbeitstage-2027/` |
| Arbeitsstunden berechnen: Formel, Beispiele, Fehler | `/de/arbeitszeit/arbeitszeit-berechnen/` |
| Brückentage 2027: Mit wenig Urlaub viel frei | `/de/arbeitszeit/brueckentage-2027/` |
| Industrieminuten-Tabelle: Minuten in Dezimalstunden | `/de/arbeitszeit/industrieminuten-tabelle/` |
| Pausenregelung nach ArbZG | `/de/arbeitszeit/pausenregelung/` |
| Ruhezeit nach Arbeitszeitgesetz: Die 11-Stunden-Regel | `/de/arbeitszeit/ruhezeit/` |
| Überstunden auszahlen: Regeln, Grenzen & Zuschläge | `/de/arbeitszeit/ueberstunden-regeln/` |
| Urlaubsanspruch berechnen – bei Teilzeit & Jobwechsel | `/de/arbeitszeit/urlaubsanspruch-berechnen/` |
| Mindestlohn 2027: 14,60 € – Monatslohn & Minijob-Grenze | `/de/lohn-gehalt/mindestlohn-2027/` |
| Minijob 2027: 633-€-Grenze und maximale Stunden | `/de/lohn-gehalt/minijob-2027/` |
| Feiertage 2027: Alle Termine nach Bundesland | `/de/datum/feiertage-2027/` |

New articles come from `content/queue-de.csv` (Mon/Wed/Fri, auto-checked, auto-published).

## 5. Category, info and legal pages

| Page | URL |
| --- | --- |
| Home | `/de/` |
| Arbeitszeit / Lohn & Gehalt / Datum | `/de/arbeitszeit/`, `/de/lohn-gehalt/`, `/de/datum/` |
| Ratgeber (all guides) | `/de/ratgeber/` |
| Über uns (author Farhan Javed) | `/de/ueber-uns/` |
| Kontakt (kontakt@taktfino.com) | `/de/kontakt/` |
| Datenschutz | `/de/datenschutz/` |
| Nutzungsbedingungen | `/de/nutzungsbedingungen/` |
| Redaktionelle Richtlinien | `/de/redaktionelle-richtlinien/` |
| Impressum | `/de/impressum/` (noindex) |
| Suche, Verlauf | noindex helper pages |

## 6. Features

- **Private by design:** inputs stay in the browser; history saved in localStorage only.
- **Coded legal rules (tested):** Feiertage for all 16 Länder + AT + CH-ZH, ArbZG breaks/rest, § 622 BGB notice periods, § 3b EStG surcharges, MuSchG, BEEG, BUrlG, Mindestlohn, ISO weeks.
- **Exports:** timesheet as PDF/Excel, calendar links.
- **PWA:** manifest + service worker, works offline.
- **SEO:** canonical, hreflang (ready for more languages), JSON-LD (WebApplication, FAQPage, Article, BreadcrumbList, Person), OG images per page, `llms.txt`, IndexNow.
- **Analytics:** Cloudflare Web Analytics (cookie-free) + GA4 only after consent.
- **Dark mode**, mobile-first, fast static HTML.

## 7. Languages

| Language | Status |
| --- | --- |
| German (DE/AT/CH) | ✅ live |
| Spanish | auto-launch ~March 2027 |
| Portuguese (BR) | ~May 2027 |
| Dutch, French, Polish, Italian, English | scheduled after that (`src/data/language-schedule.json`) |

## 8. Tech

Astro 7 (static) · TypeScript · Vitest (163 tests) · Cloudflare Pages · GitHub Actions (articles, language launch, IndexNow, monthly rebuild, yearly Bundesland update) · OpenAI for drafts with fact checks.

For setup, accounts and pending tasks see [PROJECT-STATUS.md](PROJECT-STATUS.md).
