// deps.dev lists everything a package pulls in. The npm registry lists who can publish each one.
const json = async (url) => { const r = await fetch(url); if (!r.ok) throw Object.assign(new Error(`${new URL(url).host} answered ${r.status}`), { status: r.status }); return r.json(); };
const path = (n) => encodeURIComponent(n);
async function pool(list, size, work) { const out = new Array(list.length); let next = 0; await Promise.all(Array.from({ length: Math.min(size, list.length) }, async () => { while (next < list.length) { const i = next++; out[i] = await work(list[i]); } })); return out; }
const deps = (n, v) => json(`https://api.deps.dev/v3/systems/npm/packages/${path(n)}/versions/${path(v)}:dependencies`);
// A release from the last few days may not be in deps.dev yet, so step back to the newest few it does have.
async function graph(name, version) {
  try { return await deps(name, version); } catch (e) { if (e.status !== 404) throw e; }
  const { versions } = await json(`https://api.deps.dev/v3/systems/npm/packages/${path(name)}`);
  const older = versions.filter((v) => !v.versionKey.version.includes('-') && v.versionKey.version !== version).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt))).slice(0, 5);
  for (const v of older) try { return await deps(name, v.versionKey.version); } catch { /* Try the one before. */ }
  throw new Error('not found');
}
export async function resolve(direct, tell = () => {}) {
  const all = new Map(), lost = [];
  let n = 0;
  await pool(direct, 6, async (d) => {
    try {
      const version = d.version || (await json(`https://registry.npmjs.org/${path(d.name)}/latest`)).version;
      all.set(d.name, { name: d.name, version, direct: true });
      const g = await graph(d.name, version);
      for (const { versionKey: k } of g.nodes) if (!all.has(k.name)) all.set(k.name, { name: k.name, version: k.version, direct: false });
    } catch { lost.push(d.name); }
    tell(`Followed ${++n} of ${direct.length} dependencies`);
  });
  const list = [...all.values()];
  let done = 0;
  await pool(list, 10, async (p) => {
    try { const v = await json(`https://registry.npmjs.org/${path(p.name)}/latest`); p.accounts = (v.maintainers || []).map((m) => m.name); p.fund = Boolean(v.funding); } catch { p.accounts = null; }
    if (++done % 10 === 0 || done === list.length) tell(`Looked up ${done} of ${list.length} packages`);
  });
  return { packages: list.sort((a, b) => a.name.localeCompare(b.name)), lost };
}
