// Works out how much of an app depends on each npm account.
const clean = (v) => (String(v).match(/\d+\.\d+\.\d+(?:-[\w.]+)?/) || [])[0] || null;
export function read(text) {
  const t = text.trim();
  if (!t.startsWith('{')) return [...new Set(t.split(/[\s,]+/).filter((n) => /^(@[\w.~-]+\/)?[\w.~-]+$/.test(n)))].map((name) => ({ name, version: null }));
  const j = JSON.parse(t);
  return Object.entries(j.dependencies || {}).map(([name, v]) => ({ name, version: clean(v) }));
}
// packages: [{ name, version, accounts: [..] }]. An account holds a package alone when it is the only one that can publish it.
export function accounts(packages) {
  const by = new Map();
  for (const p of packages)
    for (const a of p.accounts || []) {
      if (!by.has(a)) by.set(a, { account: a, all: [], alone: [] });
      by.get(a).all.push(p.name);
      if (p.accounts.length === 1) by.get(a).alone.push(p.name);
    }
  return [...by.values()].sort((a, b) => b.alone.length - a.alone.length || b.all.length - a.all.length || a.account.localeCompare(b.account));
}
export function summary(packages) {
  const known = packages.filter((p) => p.accounts?.length), solo = known.filter((p) => p.accounts.length === 1), by = accounts(known);
  return { total: packages.length, known: known.length, solo: solo.length, by, top: by[0] || null };
}
// If these accounts stopped, which packages would have nobody left who can publish?
export const stranded = (packages, gone) => packages.filter((p) => p.accounts?.length && p.accounts.every((a) => gone.has(a))).map((p) => p.name);
export function headline(s) {
  if (!s.known) return 'Paste a package.json to begin.';
  if (!s.solo) return `None of these ${s.known} packages rests on one account.`;
  return `${s.solo} of ${s.known} packages rest on one account each.`;
}
