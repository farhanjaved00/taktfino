# Taktfino – 6-Month Automation Roadmap (Dec 2026 → May 2027)

Stand: 28 Nov 2026. Goal: the site keeps growing for six months without manual work. Everything below runs on GitHub Actions (and two local Claude tasks) and is already set up.

---

## 1. What runs by itself

| What | When | Where | Notes |
| --- | --- | --- | --- |
| German articles | Mon / Wed / Fri 06:00 UTC | `articles.yml` | Queue `content/queue-de.csv`: 103 topics, lasts until ~July 2027. Fact check, 2 repair rounds, stuck drafts retried up to 5 runs, clean drafts go live. |
| Spanish articles | Mon / Wed / Fri, from launch | `articles.yml` | Queue `queue-es.csv`: 32 topics (~11 weeks → mid-May 2027). Starts with "semana santa 2027" (Easter 2027 = 28 March). |
| Portuguese articles | Mon / Wed / Fri, from launch | `articles.yml` | Queue `queue-pt-br.csv`: 27 topics (~9 weeks → July 2027). |
| Language launch | Every Monday | `language-launch.yml` | Spanish on/after **1 Mar 2027**, Portuguese on/after **1 May 2027** (if the previous language is live). Translates UI, drafts universal tool pages and legal pages, switches the language live. |
| IndexNow (Bing) | After every bot push | `indexnow.yml` | |
| Monthly rebuild | 1st of each month | `scheduled-rebuild.yml` | Refreshes year-dependent tables. |
| Bundesland pages → new year | 2 January | `roll-regions.yml` | 2027/2028 on 2 Jan 2027; only replaced if the fact check passes. |
| Minimum wages DE / MX / BR | 3 January, 11:00 PKT | local task `taktfino-yearly-wage-update` | Looks up the official values, updates data + tests + examples, pushes only if everything passes. Needs the Claude app to be open (runs on next start otherwise). |
| Weekly extra check | Saturday 10:00 PKT | local task `taktfino-weekly-draft-check` | Optional safety net. |

## 2. Month by month

| Month | What happens automatically | New pages (approx.) |
| --- | --- | --- |
| **Dec 2026** | ~13 German articles (Brückentage, Feiertage, Minijob, year-end topics) | +13 |
| **Jan 2027** | ~13 German articles · Bundesland pages → 2027/2028 · minimum wages 2027 | +13 |
| **Feb 2027** | ~12 German articles | +12 |
| **Mar 2027** | **Spanish goes live** (1 Mar): home, 8 universal tools, 3 Mexico tools, legal pages · German + Spanish articles (Semana Santa first) | +26 |
| **Apr 2027** | German + Spanish articles | +26 |
| **May 2027** | **Portuguese goes live** (1 May): 8 universal tools, 3 Brazil tools · articles in de, es, pt-br | +39 |

Total by end of May 2027: roughly **180–190 indexable pages** (today 52).

## 3. Country tools (built and tested)

Each tool has its rules in code with unit tests, official sources on the page, and worked examples that match the calculator.

| Language | Tool | URL | Main keyword (Semrush, monthly) |
| --- | --- | --- | --- |
| es (MX) | Finiquito & liquidación (LFT) | `/es/calculadora-de-finiquito/` | calculadora de finiquito 33,100 + calcular finiquito 22,200 |
| es (MX) | Aguinaldo | `/es/calculadora-de-aguinaldo/` | calculadora de aguinaldo 22,200 + calcular aguinaldo 14,800 |
| es (MX) | Prima vacacional + vacaciones por ley | `/es/calculadora-prima-vacacional/` | prima vacacional 33,100 + días de vacaciones por ley 22,200 |
| pt-br | Rescisão (CLT) | `/pt-br/calculadora-de-rescisao/` | calcular rescisão 90,500 + calculadora de rescisão 60,500 |
| pt-br | 13º salário | `/pt-br/calculadora-decimo-terceiro/` | calculadora de décimo terceiro 9,900 + 13 salario 6,600 |
| pt-br | Férias | `/pt-br/calculadora-de-ferias/` | calculadora de férias 18,100 + abono pecuniário 18,100 |

Code: `src/tools/mx-labor.ts`, `src/tools/br-labor.ts`, data `src/data/country-labor.json`, tests `tests/country-labor.test.ts`. Country tools only appear in their own language (`locales` in `src/config/tool-map.ts`).

## 3b. Added 28 Nov 2026 (Semrush KD < 25 pass)

| Language | Tool | URL | Keyword | Status |
| --- | --- | --- | --- | --- |
| pt-br | FGTS | `/pt-br/calculadora-fgts/` | calculo do fgts 5,400 + calculo fgts 9,900 (KD 15–22) | released by the owner 28 Nov 2026 |
| pt-br | Adicional noturno | `/pt-br/calculadora-adicional-noturno/` | adicional noturno 27,100 (KD 23) | released by the owner 28 Nov 2026 |
| nl | Vakantiegeld + vakantiedagen | `/nl/vakantiegeld-berekenen/` | vakantiegeld berekenen 8,100 (KD 19) | released by the owner 28 Nov 2026 |

Visual plan with every queued article and date: https://claude.ai/artifact/XwDKZzrFMmpMbpjHvJedT2

## 4. After May 2027 (next batch, not built yet)

| Language (launch) | Tool | Keyword (volume) |
| --- | --- | --- |
| nl (Jun 2027) | Transitievergoeding (KD 29, above the KD 25 rule) | transitievergoeding berekenen 18,100 |
| fr (Jul 2027) | Indemnité de licenciement / rupture conventionnelle | 3,600 + 6,600 |
| it (Sep 2027) | TFR + tredicesima | calcolo tfr 6,600 + calcolo tredicesima 4,400 |
| pl (Aug 2027) | Ekwiwalent za urlop | kalkulator ekwiwalentu za urlop 5,400 |

These follow the same pattern (rules + tests + content) and should be built ~1 month before each launch.

## 5. What still needs a person

1. ~~Release the 6 country tool pages~~ → released by the owner on 28 Nov 2026 (indexable as soon as each language goes live).
2. **Spanish/Portuguese articles** are checked only for structure (length, table, calculator link, no invented studies); the strict fact checker exists for German only. Spot-check a few after launch.
3. **AdSense** application once traffic arrives (owner's account).
4. **OpenAI balance** and **domain renewal**.
5. GitHub failure emails → forward to Claude.
