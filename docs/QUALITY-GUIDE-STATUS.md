# Quality guide – status for taktfino.com (20 Dec 2026)

Follows the guide "Auto Publishing Quality Checks" (claude.ai artifact). ✅ done · 🟡 partly · ⏳ open (needs the owner or time)

## A – Stay away from spam
| Item | Status | Where |
| --- | --- | --- |
| Fail-closed pipeline | ✅ | `scripts/generate-articles.mjs`: nothing goes live unless every gate passes |
| Gate 1: deserves to exist (intent, no cannibalisation, unique element) | ✅ | reader plan + `article_fits`, keyword uniqueness test, topic limit 2 per tool / 30 days |
| Gate 2: facts from data files, official sources | ✅ | `scripts/lib/facts.ts`, `src/data/*.json`, source allowlist + live link check |
| Gate 3: originality, no filler, structure by intent | ✅ | 3-gram similarity > 18 % blocks, filler lists de/es/pt-br, editor score ≥ 8/10 |
| Gate 4: minimum value | ✅ | 800+ words, table with real numbers, worked example, calculator link |
| Gate 5: technical (title/meta/canonical/hreflang/schema/links) | ✅ | `scripts/check-links.mjs` (+ orphan check), tests |
| Pace | ✅ | 2 per language and week (Mon + Thu) |
| Kill switch | ✅ | `content/PAUSE_PUBLISHING`, set by the weekly check from Search Console data |
| Multilingual: localise, never translate | ✅ | own keywords, country tools and data per market |
| Monitoring weekly / per batch / per update | ✅ | weekly task + `docs/SEARCH-HEALTH.md`, monthly pruning |
| Manual sample (human read) | ⏳ | the weekly check is done by Claude, not a human; owner should read a few articles per month |

## B – Signals Google likes
| Item | Status | Where |
| --- | --- | --- |
| Accurate tools with test suite | ✅ | 200+ tests, run before every deploy |
| Formula and examples below each tool | ✅ | tool pages expanded Dec 2026 |
| Mobile, Core Web Vitals | ✅ | PageSpeed 99/100/100/100 |
| About, Contact, Privacy, Terms, Imprint | ✅ | `src/components/pages/de/` |
| Methodology page | ✅ | Redaktionelle Richtlinien → "Rechenmethoden und Datenquellen" |
| Official sources, disclaimer, last updated | ✅ | sources box on tools/articles, "notAdvice" text |
| Real author identity | ✅ | Farhan Javed, LinkedIn (no invented credentials) |
| Hub → tools → guides, breadcrumbs, no orphans | ✅ | orphan check in the build |
| Structured data | ✅ | WebSite, Organization, WebApplication, Article, FAQPage, BreadcrumbList, Person |
| Refresh rates/holidays yearly | ✅ | scheduled tasks (3 Jan wages, 2 Jan Bundesland pages) |
| Backlinks / brand mentions (earned) | ⏳ | owner: tool directories, forums, LinkedIn post, HR/payroll blogs |
| Downloadable files (PDF/Excel) | 🟡 | Stundenzettel only |
