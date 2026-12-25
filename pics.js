/* The pictures. Each one is drawn from the data or results of a project. */
class Pics {
  constructor(canvas, options) {
    this.cv = canvas; this.o = options; this.g = canvas.getContext('2d'); this.D = window.PICDATA; this.k = -1; this.raf = 0; this.drawn = 0; this.slow = 4;
    this.layers = [document.createElement('canvas'), document.createElement('canvas')]; this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    if (!Pics.orders) { const b = atob(this.D.orders), a = Pics.orders = new Uint32Array(this.D.n); for (let i = 0, j = 0; i < a.length; i++, j += 3) a[i] = b.charCodeAt(j) << 16 | b.charCodeAt(j + 1) << 8 | b.charCodeAt(j + 2); }
    this.seen = true; this.io = new IntersectionObserver((e) => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.wake(); }); this.io.observe(canvas);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas);
  }
  size() {
    const d = Math.min(2, devicePixelRatio || 1), W = this.cv.clientWidth, H = this.cv.clientHeight; if (!W || !H || (W === this.W && H === this.H)) return;
    if (this.W && this.drawn >= this.D.n) this.slow = 0.5; this.W = W; this.H = H; this.d = d; for (const c of [this.cv, ...this.layers]) { c.width = W * d; c.height = H * d; } this.drawn = 0; this.wake();
  }
  show(k) { if (k === this.k) return; if (this.k === 5 && this.o.video) this.o.video.pause(); this.k = k; this.t0 = performance.now(); if (k === 5 && this.o.video && !this.calm.matches) this.o.video.play().catch(() => {}); this.wake(); }
  wake() { clearTimeout(this.later); if (!this.raf) this.raf = requestAnimationFrame((n) => this.tick(n)); }
  tick(now) {
    this.raf = 0; if (!this.W || this.k < 0 || !this.seen) return; const t = this.calm.matches ? 99 : Math.max(0, (now - this.t0) / 1000), g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(this.d, 0, 0, this.d, 0, 0);
    const wait = [this.race, this.cases, this.pair, this.map, this.rooms, this.play][this.k].call(this, g, this.o.box(this.W, this.H, this.k), t);
    if (wait === 0) this.wake(); else if (wait > 0) this.later = setTimeout(() => this.wake(), wait);
  }
  type(g, weight, px, align) { g.font = weight + ' ' + px + 'px ' + this.o.font; g.textAlign = align || 'left'; g.textBaseline = 'alphabetic'; }

  /* The same 339 sentences, one after another, at the speed each model really ran */
  race(g, R, t) {
    const L = this.D.lat, n = L.length, ms = this.calm.matches ? 3100 : t * 1000, side = R.w > R.h * 1.9, pw = side ? (R.w - 56) / 2 : R.w, ph = side ? R.h : (R.h - 34) / 2, head = 34, small = pw < 460;
    let c = 0, cols = 1; for (let k = 10; k < 80; k++) { const s = Math.min(pw / k, (ph - head) / Math.ceil(n / k)); if (s > c) { c = s; cols = k; } }
    let slow = 0, sum = 0; while (slow < n && (sum += L[slow]) <= ms) slow++;
    [['My model', Math.min(n, Math.floor(ms / 9.1)), this.o.hot], ['3B LLM', slow, this.o.ink]].forEach(([name, done, color], j) => {
      const x = R.x + (side ? j * (pw + 56) : 0), y = R.y + (side ? 0 : j * (ph + 34)), q = c * 0.8;
      g.fillStyle = color; this.type(g, 700, small ? 17 : 20); g.fillText(name, x, y + 18); this.type(g, 400, small ? 15 : 17, 'right'); g.fillText(done + ' of ' + n + ' sentences', x + cols * c - c * 0.2, y + 18);
      for (let i = 0; i < n; i++) { g.globalAlpha = i < done ? 1 : 0.2; g.fillStyle = i < done ? color : this.o.ink; g.fillRect(x + (i % cols) * c, y + head + Math.floor(i / cols) * c, q, q); } g.globalAlpha = 1;
    });
    return this.calm.matches || slow >= n ? -1 : ms < 3300 ? 0 : 120;
  }
  /* 100 fraud cases, and how many each method covers */
  cases(g, R, t) {
    const two = R.w > R.h * 1.7, head = two ? 38 : 0, s = two ? Math.min(R.h - head, (R.w - 80) / 2) : Math.min(R.w, R.h), c = s / 10, q = c * 0.82, a = Math.min(14, (t - 0.1) * 26), b = Math.min(81, (t - 1) * 90);
    const cell = (x, y, on, color) => { if (on) { g.fillStyle = color; g.fillRect(x, y, q, q); } else { g.globalAlpha = 0.2; g.fillStyle = this.o.ink; g.fillRect(x, y, q, q); g.globalAlpha = 1; } };
    const grid = (x0, y0, f) => { for (let i = 0; i < 100; i++) { const r = (i * 37 + 11) % 100; f(x0 + (i % 10) * c, y0 + Math.floor(i / 10) * c, r); } };
    if (two) {
      const x2 = R.x + s + 80; g.fillStyle = this.o.ink; this.type(g, 700, 20); g.fillText('Standard method: 14', R.x, R.y + 18); g.fillText('Calibrated by class: 95', x2, R.y + 18);
      grid(R.x, R.y + head, (x, y, r) => cell(x, y, r < a, this.o.hot)); grid(x2, R.y + head, (x, y, r) => cell(x, y, r < 95 && r < (t - 1) * 110, this.o.ink));
    } else grid(R.x + R.w - s + c * 0.18, R.y + (R.h - s) / 2, (x, y, r) => cell(x, y, r < a || (r >= 14 && r - 14 < b), r < 14 ? this.o.hot : this.o.ink));
    return t < 2 ? 0 : -1;
  }
  /* One KPI, two reports */
  pair(g, R, t) {
    const e = 1 - Math.pow(1 - Math.min(1, t / 0.9), 3), f = (v) => Math.round(v * e).toLocaleString('en-US'), side = R.w > R.h * 2.2; this.type(g, 700, 100);
    const w = g.measureText('9,563').width / 100, s = side ? Math.min((R.w - 60) / 2 / w, R.h) : Math.min(R.w / w, R.h * 0.56), m = R.y + R.h / 2;
    if (side) { this.type(g, 700, s); g.fillStyle = this.o.ink; g.fillText(f(6491), R.x - s * 0.03, m + s * 0.36); g.fillStyle = this.o.hot; g.fillText(f(9563), R.x + R.w / 2 + 30, m + s * 0.36); }
    else { this.type(g, 700, s, 'right'); g.fillStyle = this.o.ink; g.fillText(f(6491), R.x + R.w, m - s * 0.09); g.fillStyle = this.o.hot; g.fillText(f(9563), R.x + R.w, m + s * 0.79); }
    return t < 0.9 ? 0 : -1;
  }
  /* Where a place lands on the map, in canvas pixels */
  at(lng, lat) { const R = this.o.box(this.cv.clientWidth, this.cv.clientHeight, 3), s = Math.min(R.w / 38.23, R.h / 39.4); return [R.x + (R.w - s * 38.23) * (this.o.align ?? 1) + (lng + 74) / 39.4 * 38.23 * s, R.y + (R.h - s * 39.4) / 2 + (5.4 - lat) * s]; }
  /* Every delivery, one line from seller to customer, in the order they were placed */
  map(g, R, t) {
    const D = this.D, N = D.grid, s = Math.min(R.w / 38.23, R.h / 39.4), sx = s * 38.23 / N, sy = s * 39.4 / N, x0 = R.x + (R.w - s * 38.23) * (this.o.align ?? 1), y0 = R.y + (R.h - s * 39.4) / 2, q = Math.min(1, t / this.slow), end = Math.floor(D.n * q * q * (3 - 2 * q));
    if (this.drawn < end) {
      const dim = Math.min(1, Math.max(0.55, s / 18)), os = this.layers.map((c, l) => {
        const o = c.getContext('2d'); if (!this.drawn) { o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, c.width, c.height); }
        o.setTransform(this.d, 0, 0, this.d, 0, 0); o.lineWidth = Math.max(0.5, Math.min(0.75, s / 30)); o.strokeStyle = l ? this.o.hot : this.o.ink; o.globalAlpha = (l ? 0.1 : 0.055) * dim; return o;
      });
      for (let i = this.drawn; i < end; i++) { const v = Pics.orders[i], o = os[v >> 23], a = (v >> 13 & 1023) * 2, b = (v & 8191) * 2; o.beginPath(); o.moveTo(x0 + D.sell[a] * sx, y0 + D.sell[a + 1] * sy); o.lineTo(x0 + D.cust[b] * sx, y0 + D.cust[b + 1] * sy); o.stroke(); }
      this.drawn = end;
    }
    g.setTransform(1, 0, 0, 1, 0, 0); for (const c of this.layers) g.drawImage(c, 0, 0);
    if (this.burst && t < 1.25) {
      g.setTransform(this.d, 0, 0, this.d, 0, 0); g.lineWidth = 1.5; g.lineCap = 'round'; g.globalAlpha = 0.85 * Math.min(1, (1.25 - t) / 0.45);
      for (let l = 0; l < 2; l++) { g.strokeStyle = l ? this.o.hot : this.o.ink; g.beginPath(); for (let j = 0; j < 520; j++) { const v = Pics.orders[Math.floor((j + 0.5) / 520 * D.n)]; if ((j % 4 === 0) !== !!l) continue; const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, (t - (j * 7 % 20) / 60) / 0.6)), 3), a = (v >> 13 & 1023) * 2, b = (v & 8191) * 2, ax = D.sell[a], ay = D.sell[a + 1]; if (e <= 0) continue; g.moveTo(x0 + ax * sx, y0 + ay * sy); g.lineTo(x0 + (ax + (D.cust[b] - ax) * e) * sx, y0 + (ay + (D.cust[b + 1] - ay) * e) * sy); } g.stroke(); }
      g.globalAlpha = 1;
    } else this.burst = false;
    if (this.o.count) this.o.count(this.drawn); if (q === 1) this.slow = 0.5; return q < 1 || this.burst ? 0 : -1;
  }
  /* The 50 simulated rooms, floor plans to scale: microphone in white, talkers in yellow */
  rooms(g, R, t) {
    const rs = this.D.rooms, gap = 9; let lo = 2, hi = 60, L;
    const pack = (s) => { let x = 0, y = 0, h = 0; const at = []; for (const r of rs) { const w = r[0] * s, e = r[1] * s; if (x + w > R.w) { x = 0; y += h + gap; h = 0; } at.push([x, y, w, e]); x += w + gap; h = Math.max(h, e); } return { at, h: y + h }; };
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, p = pack(m); if (p.h <= R.h) { lo = m; L = p; } else hi = m; } const s = lo, top = R.y + (R.h - L.h) / 2;
    rs.forEach((r, i) => {
      const a = Math.min(1, (t * 60 - i) / 8); if (a <= 0) return; const [x, y, w, h] = L.at[i], X = R.x + x, Y = top + y, e = Math.min(6, s * 0.5); g.globalAlpha = a; g.strokeStyle = g.fillStyle = this.o.ink; g.lineWidth = 1.5; g.strokeRect(X + 0.75, Y, w, h);
      g.fillRect(X + r[2] * s - e / 2, Y + r[3] * s - e / 2, e, e); g.fillStyle = this.o.hot;
      for (let j = 0; j < 4; j++) { if (t * 60 < i + 14 + j * 6) break; g.beginPath(); g.arc(X + r[4 + j * 2] * s, Y + r[5 + j * 2] * s, Math.min(4, s * 0.32), 0, 6.3); g.fill(); } g.globalAlpha = 1;
    }); return t < 1.8 ? 0 : -1;
  }
  /* Gameplay */
  play(g, R) {
    const v = this.o.video, w = Math.min(R.w, R.h * 16 / 9), h = w * 9 / 16, x = R.x + R.w - w, y = R.y + (R.h - h) / 2; if (!v) return -1;
    const src = v.readyState > 1 ? v : this.o.still; if (src && (src.readyState > 1 || src.naturalWidth)) g.drawImage(src, x, y, w, h); return this.calm.matches ? -1 : 40;
  }
}
