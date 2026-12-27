/** GitHub silently stops running a workflow whose YAML is invalid (20–27 Dec 2026: ": " inside a one-line `run:`). */
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { parse } from 'yaml';

const dir = '.github/workflows';
describe('GitHub workflows', () => {
  it.each(fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f)))('%s is valid YAML with triggers and jobs', (f) => {
    const w = parse(fs.readFileSync(`${dir}/${f}`, 'utf8'));
    expect(w.on).toBeTruthy();
    expect(Object.keys(w.jobs ?? {}).length).toBeGreaterThan(0);
  });
  it('rejects the line that broke the article bot', () => {
    expect(() => parse('run: echo "::warning::Publishing paused: $(head -1 x)"')).toThrow();
  });
});
