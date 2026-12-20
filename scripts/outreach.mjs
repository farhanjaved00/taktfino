/**
 * Guest-post outreach helper. Nothing is sent automatically: the script prepares each message and opens it
 * in your mail app or the site's form, you check it and press Send yourself.
 *
 *   npm run outreach              overview + what is due today
 *   npm run outreach -- open <id> open the e-mail (mailto) or form, pitch text copied to the clipboard
 *   npm run outreach -- sent <id> mark as sent today
 *   npm run outreach -- followup <id>   open the follow-up (7+ days after sending, once)
 *   npm run outreach -- reply <id> "yes|no|later" ["note"]
 *   npm run outreach -- live <id> <url-of-published-article>
 *
 * Data: docs/outreach/tracker.csv · texts: docs/outreach/guest-pitches.md (sections "## 1." … "## 6.")
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const TRACK = 'docs/outreach/tracker.csv', PITCH = 'docs/outreach/guest-pitches.md';
const FOLLOW_DAYS = 7, PER_WEEK = 3;
const today = new Date().toISOString().slice(0, 10);

function parse(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.some(Boolean));
}
const cell = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const rows = parse(fs.readFileSync(TRACK, 'utf8')); const head = rows.shift();
const items = rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] || ''])));
const save = () => fs.writeFileSync(TRACK, [head, ...items.map((x) => head.map((h) => x[h]))].map((r) => r.map(cell).join(',')).join('\n') + '\n');
const days = (d) => (d ? Math.floor((Date.parse(today) - Date.parse(d)) / 864e5) : null);

function pitch(n) {
  const md = fs.readFileSync(PITCH, 'utf8');
  const m = md.split(/\n---\n/).find((s) => new RegExp(`^## ${n}\\.`, 'm').test(s));
  if (!m) throw new Error(`no section "## ${n}." in ${PITCH}`);
  return m.replace(/^## .*$/m, '').replace(/^\*\*(An|Betreff):\*\*.*$/gm, '').replace(/^Hinweis:.*$/gm, '').replace(/\*\*/g, '').trim();
}
const followText = (x) => `Guten Tag,\n\nich wollte kurz nachfragen, ob Sie meinen Vorschlag für einen Gastbeitrag vom ${x.sent.split('-').reverse().join('.')} erhalten haben („${x.subject || x.site}“). Falls das Thema gerade nicht passt, schlage ich gern ein anderes vor – oder Sie geben mir kurz Bescheid, dann melde ich mich nicht erneut.\n\nViele Grüße\nFarhan Javed\nTaktfino – https://taktfino.com\nkontakt@taktfino.com`;

function openItem(x, body, subject) {
  try { execFileSync('pbcopy', { input: body }); } catch { /* not macOS */ }
  const url = x.channel === 'email' ? `mailto:${x.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : x.to;
  try { execFileSync('open', [url]); } catch { console.log(url); }
  console.log(`${x.channel === 'email' ? 'Mail opened' : 'Form opened'} for ${x.site}. Text is on the clipboard. Check it, send it, then run: npm run outreach -- sent ${x.id}`);
}

const [cmd, id, ...rest] = process.argv.slice(2);
const x = id && items.find((i) => i.id === id);
if (id && !x) { console.error(`unknown id ${id}`); process.exit(1); }
const sentThisWeek = items.filter((i) => i.sent && days(i.sent) < 7).length;

if (cmd === 'open') {
  if (sentThisWeek >= PER_WEEK) console.warn(`Note: ${sentThisWeek} pitches already sent in the last 7 days (limit ${PER_WEEK}). Better wait.`);
  openItem(x, pitch(x.pitch_section), x.subject);
} else if (cmd === 'sent') { x.sent = today; x.status = 'sent'; save(); console.log(`${x.site}: sent ${today}`); }
else if (cmd === 'followup') {
  if (!x.sent || days(x.sent) < FOLLOW_DAYS) { console.error(`Follow-up only ${FOLLOW_DAYS}+ days after sending.`); process.exit(1); }
  if (x.followup_sent) { console.error('Already followed up once – do not chase again.'); process.exit(1); }
  openItem(x, followText(x), `Re: ${x.subject || 'Gastbeitrag-Vorschlag'}`); x.followup_sent = today; x.status = 'followed-up'; save();
} else if (cmd === 'reply') { x.reply = rest[0] || ''; x.status = `reply:${x.reply}`; if (rest[1]) x.notes = rest[1]; save(); console.log(`${x.site}: ${x.status}`); }
else if (cmd === 'live') { x.link_url = rest[0] || ''; x.status = 'live'; save(); console.log(`${x.site}: live at ${x.link_url}`); }
else {
  console.log(`Outreach – ${today} (sent in the last 7 days: ${sentThisWeek}/${PER_WEEK})\n`);
  for (const i of items) {
    const d = days(i.sent); let todo = '';
    if (i.status === 'ready') todo = sentThisWeek < PER_WEEK ? `→ npm run outreach -- open ${i.id}` : '(wait – weekly limit reached)';
    else if (i.status === 'sent' && d >= FOLLOW_DAYS) todo = `→ follow-up due: npm run outreach -- followup ${i.id}`;
    else if (i.status === 'followed-up' && days(i.followup_sent) >= 14) todo = '→ no answer: mark as closed (reply no)';
    else if (i.status.startsWith('reply:yes')) todo = '→ write the article (exclusive, own text), then: live <id> <url>';
    console.log(`${i.id.padEnd(20)} ${i.status.padEnd(14)} ${i.sent || '–'}  ${todo}`);
  }
}
