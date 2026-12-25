import { headline, read, stranded, summary } from './core.js';
import { $, day, el, num, pack, plural } from './kit.js';
import { resolve } from './live.js';

let sample, packages = [], gone = new Set();
const NS = 'http://www.w3.org/2000/svg';
// Sunflower order: dots fill a circle evenly from the middle.
const seeds = (n, r) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996, d = r * Math.sqrt((i + 0.5) / n); return [Math.cos(a) * d, Math.sin(a) * d]; });

function crowd() {
  const s = summary(packages), svg = $('crowd'), W = svg.clientWidth || 900, narrow = W < 620;
  const solo = s.by.filter((a) => a.alone.length), shared = packages.filter((p) => p.accounts?.length > 1);
  const items = [...solo.map((a) => ({ a, r: 15 * Math.sqrt(a.alone.length) + 7 })), ...(shared.length ? [{ shared, r: 11 * Math.sqrt(shared.length) + 7 }] : [])];
  const c = pack(items, 5);
  if (!c.length) { svg.replaceChildren(); return; }
  const x0 = Math.min(...c.map((p) => p.x - p.r)), x1 = Math.max(...c.map((p) => p.x + p.r)), y0 = Math.min(...c.map((p) => p.y - p.r)), y1 = Math.max(...c.map((p) => p.y + p.r));
  const H = narrow ? Math.min(420, ((y1 - y0) / (x1 - x0)) * W) : Math.min(560, ((y1 - y0) / (x1 - x0)) * W), k = Math.min(W / (x1 - x0), H / (y1 - y0));
  svg.setAttribute('viewBox', `${(x0 + x1) / 2 - W / k / 2} ${y0 - 2} ${W / k} ${y1 - y0 + 4}`);
  svg.style.height = `${H}px`;
  svg.replaceChildren(...c.map((p) => {
    const g = document.createElementNS(NS, 'g');
    if (p.shared) {
      g.append(el('title', { text: `${plural(p.shared.length, 'package')} with more than one account` }));
      const out = new Set(stranded(packages, gone));
      seeds(p.shared.length, p.r - 7).forEach(([x, y], i) => g.append(el('circle', { class: out.has(p.shared[i].name) ? 'big' : 'many', cx: p.x + x, cy: p.y + y, r: 7.6 })));
      return g;
    }
    const n = p.a.alone.length, off = gone.has(p.a.account);
    g.setAttribute('class', off ? 'left' : '');
    g.setAttribute('role', 'button');
    g.setAttribute('tabindex', '0');
    g.setAttribute('aria-pressed', String(off));
    g.setAttribute('aria-label', `${p.a.account} alone can publish ${plural(n, 'package')}`);
    g.append(el('title', { text: `${p.a.account}: ${p.a.alone.join(', ')}` }), el('circle', { class: 'big', cx: p.x, cy: p.y, r: p.r }), ...seeds(n, p.r - 11).map(([x, y]) => el('circle', { class: 'dot', cx: p.x + x, cy: p.y + y, r: 5.5 })));
    const flip = () => { if (gone.has(p.a.account)) gone.delete(p.a.account); else gone.add(p.a.account); draw(p.a.account); };
    g.addEventListener('click', flip);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    g.dataset.who = p.a.account;
    return g;
  }));
}
function draw(focus) {
  const s = summary(packages), out = stranded(packages, gone);
  $('headline').textContent = gone.size ? `${plural(out.length, 'package')} would have nobody left.` : headline(s);
  $('gone').textContent = gone.size ? `Without ${[...gone].slice(0, 4).join(', ')}${gone.size > 4 ? ` and ${gone.size - 4} more` : ''}: ${out.slice(0, 14).join(', ')}${out.length > 14 ? ` and ${out.length - 14} more` : ''}.` : 'Each dark circle is one account and each dot inside is a package only it can publish. White dots have more than one account. Tap a circle to imagine it gone.';
  $('back').hidden = !gone.size;
  crowd();
  if (focus) [...$('crowd').querySelectorAll('[data-who]')].find((g) => g.dataset.who === focus)?.focus({ preventScroll: true });
  $('top').replaceChildren(...s.by.filter((a) => a.alone.length).slice(0, 8).map((a) => el('li', {}, el('b', {}, el('a', { href: `https://www.npmjs.com/~${a.account}`, text: a.account })), el('strong', { text: a.alone.length }), el('p', { text: a.alone.slice(0, 24).join(', ') + (a.alone.length > 24 ? ` and ${a.alone.length - 24} more` : '') }))));
}
function start() {
  packages = sample.packages; gone = new Set();
  $('what').textContent = `The sample is ${sample.name}, a popular web framework, and everything it installs. Read on ${day(sample.read)}.`;
  draw();
}
$('back').addEventListener('click', () => { gone = new Set(); draw(); });
$('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  let list;
  try { list = read($('file').value); } catch { $('say').textContent = 'That JSON has a mistake in it, so it could not be read.'; return; }
  if (!list.length) { $('say').textContent = 'No dependencies found in that.'; return; }
  const b = $('form').querySelector('.full');
  b.disabled = true;
  try {
    const r = await resolve(list.slice(0, 80), (t) => { $('say').textContent = `${t}.`; });
    if (!r.packages.length) throw new Error('None of those names were found on npm');
    packages = r.packages; gone = new Set();
    $('what').textContent = `Your list, plus everything it installs. Read just now.`;
    $('say').textContent = `Done. ${plural(packages.length, 'package')} in all.${r.lost.length ? ` Not found: ${r.lost.slice(0, 6).join(', ')}.` : ''}${list.length > 80 ? ' Only the first 80 were followed.' : ''}`;
    draw();
    $('headline').scrollIntoView({ block: 'center' });
  } catch (err) { $('say').textContent = navigator.onLine ? `The check stopped. ${err.message}.` : 'This needs a connection. The sample still works offline.'; }
  b.disabled = false;
});
$('sample').addEventListener('click', () => { $('file').value = ''; $('say').textContent = ''; start(); });
sample = await (await fetch('data/sample.json')).json();
$('surveyhead').textContent = `${num(sample.survey.solo)} of the 1,000 most downloaded npm packages have one account`;
$('surveysay').textContent = `One stolen password or one person walking away is enough to put each of those at risk. ${num(sample.survey.known)} of the 1,000 could be read on ${day(sample.read)}. Some accounts belong to a team, so this counts keys and not people.`;
start();
let w = innerWidth;
addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; crowd(); } });
