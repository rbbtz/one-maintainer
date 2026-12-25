// Saves the sample app and the survey of the 1,000 most downloaded npm packages.
// Usage: node scripts/snapshot.mjs names.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { summary } from '../src/core.js';
import { resolve } from '../src/live.js';
const read = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
const v = (await (await fetch('https://registry.npmjs.org/express/latest')).json()).version;
const r = await resolve([{ name: 'express', version: v }]);
const s = summary(r.packages);
let survey = null;
if (process.argv[2]) {
  const names = readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(0, 1000);
  const got = [];
  let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (next < names.length) { const n = names[next++]; for (let k = 0; k < 4; k++) try { const j = await (await fetch(`https://registry.npmjs.org/${encodeURIComponent(n)}/latest`)).json(); got.push(j.maintainers.length); break; } catch { await new Promise((f) => setTimeout(f, 800)); } } }));
  survey = { asked: names.length, known: got.length, solo: got.filter((n) => n === 1).length };
}
writeFileSync(new URL('../data/sample.json', import.meta.url), JSON.stringify({ read, name: `Express ${v}`, survey, ...r }));
console.log(`express ${v}`, s.known, 'packages', s.solo, 'solo', s.by.slice(0, 5).map((a) => [a.account, a.alone.length, a.all.length]), survey, r.lost);
