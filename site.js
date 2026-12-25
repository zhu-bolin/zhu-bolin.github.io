{
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const rows = [...$('work').children], ids = rows.map((a) => a.hash.slice(1)), arts = ids.map((id) => $('p-' + id)), names = arts.map((a) => a.querySelector('h1').textContent);
const look = { ink: '#ffffff', hot: '#ffd21a', font: 'Schibsted, sans-serif' };

/* Home: resting on the deliveries, showing another project's picture while its row is pointed at */
const REST = 3, CAPS = [
  'The same 339 sentences at real speed. The LLM needs about three minutes.',
  'Out of 100 fraud cases, the standard method covers 14 (yellow). Calibrating by class covers 95.',
  'Late shipments, counted by two different reports.',
  $('cap').textContent,
  'The 50 simulated rooms, to scale. Yellow marks each talker.',
  'Build a Pirate Fleet, the newest of the three games.'];
let on = REST, home = null, back = 0; const video = document.createElement('video'), still = new Image();
video.muted = video.loop = video.playsInline = true; video.preload = 'none';
const show = (k) => { on = k; rows.forEach((a, i) => a.classList.toggle('on', i === k)); $('cap').textContent = CAPS[k]; if (k === 5 && !video.src) { video.src = 'game-pirate.mp4'; still.src = 'game-pirate.jpg'; } if (home) home.show(k); };
const wide = matchMedia('(min-width:901px)');
const box = (W, H, k) => !wide.matches ? { x: 20, y: 4, w: W - 40, h: H - 8 } : k === 3 ? { x: W * 0.36, y: -H * 0.035, w: W * 0.62, h: H * 0.985 } : { x: Math.max(570, W * (W < 1600 ? 0.44 : 0.4)), y: 44, w: W - Math.max(570, W * (W < 1600 ? 0.44 : 0.4)) - Math.min(52, W * 0.034), h: H - 140 };
if (matchMedia('(hover: hover)').matches) {
  rows.forEach((a, i) => a.addEventListener('pointerenter', () => { clearTimeout(back); show(i); }));
  $('work').addEventListener('pointerleave', () => { back = setTimeout(show, 900, REST); });
}
rows.forEach((a, i) => a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { clearTimeout(back); show(i); } }));
show(REST);

/* The opening: the name fills a yellow screen, the yellow closes into São Paulo, and the deliveries start from there */
const root = document.documentElement, veil = $('veil'), big = $('big'), EASE = 'cubic-bezier(.7,0,.25,1)', OUT = 'cubic-bezier(.2,.8,.2,1)';
const ring = (x, y, r) => `circle(${r}px at ${x}px ${y}px)`, reach = (x, y) => Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
const hub = () => { const [x, y] = home.at(-46.63, -23.55), r = $('pic').getBoundingClientRect(); return [r.left + x, r.top + y]; };
function open() {
  scrollTo({ top: 0, behavior: 'instant' }); const h1 = document.querySelector('.hero h1'), r = h1.getBoundingClientRect(), text = document.createRange(); text.selectNodeContents(h1); const w = text.getBoundingClientRect().width;
  Object.assign(big.style, { left: r.left + 'px', top: r.top + 'px', fontSize: getComputedStyle(h1).fontSize, opacity: 1 });
  const s = Math.min(innerWidth * 0.92 / w, innerHeight * 0.8 / r.height), far = `translate(${(innerWidth - w * s) / 2 - r.left}px,${(innerHeight - r.height * s) / 2 - r.top}px) scale(${s})`, [x, y] = hub(), all = [], rise = 500, hold = 680, close = 660;
  const go = (el, frames, o) => { const a = el.animate(frames, { fill: 'both', ...o }); all.push(a); return a; };
  [...big.children].forEach((el, i) => go(el, { transform: ['translateY(112%)', 'none'] }, { duration: rise - 130, delay: i * 18, easing: OUT }));
  for (const el of [big, h1]) go(el, { transform: [far, 'none'] }, { duration: close + 60, delay: hold, easing: EASE });
  h1.style.transformOrigin = '0 0';
  go(veil, { clipPath: [ring(x, y, reach(x, y)), ring(x, y, 0)] }, { duration: close, delay: hold, easing: EASE });
  const parts = [document.querySelector('.col>p'), ...rows, document.querySelector('.hero>.links'), $('cap')];
  parts.forEach((el, i) => go(el, { clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'] }, { duration: 300, delay: hold + close * 0.88 + i * 32, easing: 'cubic-bezier(.3,.7,.2,1)' }));
  let done = false; const begin = setTimeout(() => { home.burst = true; home.slow = 3; home.show(on); }, hold + close * 0.86);
  const end = () => { if (done) return; done = true; clearTimeout(begin); all.forEach((a) => a.cancel()); h1.style.transformOrigin = ''; big.style.opacity = ''; root.classList.remove('opening'); if (home.k < 0) home.show(on); for (const e of ['pointerdown', 'keydown', 'wheel', 'touchmove']) removeEventListener(e, end); };
  for (const e of ['pointerdown', 'keydown', 'wheel', 'touchmove']) addEventListener(e, end, { passive: true });
  Promise.all(all.map((a) => a.finished)).then(end, () => {});
}

/* Changing pages: yellow spreads from the link that was clicked, then closes again on the new page */
let from = null, busy = false;
async function change() {
  const at = from; from = null; if (!at || busy || calm.matches || !veil.animate) return go(false); busy = true; veil.classList.add('go');
  try {
    await veil.animate({ clipPath: [ring(...at, 0), ring(...at, reach(...at))] }, { duration: 300, easing: 'cubic-bezier(.6,0,.8,.6)', fill: 'forwards' }).finished; go(false);
    const to = $('home').hidden ? [innerWidth * 0.5, innerHeight * 0.62] : hub(); await veil.animate({ clipPath: [ring(...to, reach(...to)), ring(...to, 0)] }, { duration: 420, easing: 'cubic-bezier(.3,.3,.2,1)', fill: 'forwards' }).finished;
  } finally { veil.classList.remove('go'); veil.getAnimations().forEach((a) => a.cancel()); busy = false; }
}

/* Project pages */
let ready = false; const made = new Map();
function go(first) {
  const hash = location.hash.slice(1), k = ids.indexOf(hash), was = !$('project').hidden;
  $('home').hidden = k >= 0; $('project').hidden = k < 0; arts.forEach((a, i) => { a.hidden = i !== k; }); document.title = k < 0 ? 'Bolin Zhu' : names[k] + ', Bolin Zhu';
  if (k >= 0) {
    const j = (k + 1) % ids.length; $('next').href = '#' + ids[j]; $('next').lastElementChild.textContent = names[j];
    scrollTo({ top: 0, behavior: 'instant' }); if (!first) arts[k].querySelector('h1').focus({ preventScroll: true });
    const c = arts[k].querySelector('.pic'); if (ready && c) { let p = made.get(c); if (!p) { p = new Pics(c, { ...look, align: 0.5, box: (W, H) => ({ x: 0, y: 0, w: W, h: H }) }); p.slow = 2.5; made.set(c, p); } p.k = -1; p.show(+c.dataset.k); }
  } else if (was) { if (hash && $(hash)) $(hash).scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' }); show(REST); }
  if (k < 0 && ready && !home) { home = new Pics($('pic'), { ...look, box, video, still, count: (n) => { if (on === REST && home) $('cap').textContent = CAPS[REST].replace('95,989', n.toLocaleString('en-US')); } }); if (root.classList.contains('opening')) open(); else home.show(on); }
}
addEventListener('hashchange', change); addEventListener('popstate', () => { if (!from) go(false); });
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; const id = a.hash.slice(1), r = a.getBoundingClientRect(); if (id && !ids.includes(id)) return;
  from = e.clientX || e.clientY ? [e.clientX, e.clientY] : [r.left + r.width / 2, r.top + r.height / 2]; if (busy) { e.preventDefault(); from = null; return; }
  if (!id) { e.preventDefault(); try { history.pushState(null, '', location.pathname + location.search); change(); } catch { location.hash = ''; } }
});

/* The gameplay clip plays only while it is on screen */
const clip = $('clip'), button = $('clipbtn'); let hold = calm.matches, near = false;
const roll = () => {
  button.textContent = hold ? 'Play' : 'Pause'; button.setAttribute('aria-label', (hold ? 'Play' : 'Pause') + ' the gameplay clip');
  if (hold || !near) clip.pause(); else clip.play().catch((e) => { if (e.name === 'NotAllowedError') { hold = true; roll(); } });
};
button.addEventListener('click', () => { hold = !hold; roll(); });
new IntersectionObserver((e) => { near = e[e.length - 1].isIntersecting; roll(); }, { threshold: 0.2 }).observe(clip);

/* Accuracy against time per sentence */
const sc = $('scatter');
new ResizeObserver(() => {
  const w = sc.clientWidth; if (!w) return; const L = 52, R = w - 14, T = 20, D = 356, X = (v) => L + (Math.log10(v) - Math.log10(4)) / (3 - Math.log10(4)) * (R - L), Y = (v) => D - (v - 76) / 24 * (D - T), big = w > 640, grid = 'rgba(23,66,201,.24)';
  let s = ''; for (const v of [80, 85, 90, 95, 100]) s += `<path d="M${L} ${Y(v)}H${R}" stroke="${grid}"/><text class="ax" x="${L - 10}" y="${Y(v) + 5}" text-anchor="end">${v}%</text>`;
  for (const [v, l] of [[10, '10 ms'], [100, '100 ms'], [1000, '1 second']]) s += `<text class="ax" x="${X(v)}" y="${D + 32}" text-anchor="${v === 1000 ? 'end' : 'middle'}">${l}</text>`;
  const x1 = X(284), y1 = Y(79.4), x2 = X(560), y2 = Y(91.2), a = Math.atan2(y2 - y1, x2 - x1), ex = x2 - 13 * Math.cos(a), ey = y2 - 13 * Math.sin(a), tip = (o) => `M${ex - 11 * Math.cos(a + o)} ${ey - 11 * Math.sin(a + o)}L${ex} ${ey}`;
  s += `<path d="M${x1 + 11 * Math.cos(a)} ${y1 + 11 * Math.sin(a)}L${ex} ${ey}${tip(0.5)}${tip(-0.5)}" fill="none" stroke="#1742c9" stroke-width="1.5"/>`;
  for (const [t, x, y, c, dx, dy, k] of [['FinBERT 95.6%', 9.1, 95.6, '#ffd21a', 16, -5, 'start'], ['DistilBERT 94.8%', 6, 94.8, '#ffd21a', -4, 30, 'start'], ['gpt-5.4-mini 97.6%', 700, 97.6, 'none', -18, big ? -4 : -8, 'end'], [(big ? 'Qwen 3B, best prompt ' : 'Best prompt ') + '91.2%', 560, 91.2, '#1742c9', -20, big ? -4 : 15, 'end'], ['Qwen 3B 79.4%', 284, 79.4, '#1742c9', -18, 5, 'end']])
    s += `<circle cx="${X(x)}" cy="${Y(y)}" r="8" fill="${c}" stroke="#1742c9" stroke-width="2"/><text x="${X(x) + dx}" y="${Y(y) + dy}" text-anchor="${k}">${t}</text>`;
  sc.innerHTML = s;
}).observe(sc);

go(true); const start = () => { if (!ready) { ready = true; go(true); } }; document.fonts.load('700 40px Schibsted').then(start, start); setTimeout(start, 1500);
}
