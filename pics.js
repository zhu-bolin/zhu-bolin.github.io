/* The pictures. Each one is drawn from the data or results of a project. */
class Pics {
  constructor(canvas, options) {
    this.cv = canvas; this.o = options; this.g = canvas.getContext('2d'); this.D = window.PICDATA; this.k = -1; this.raf = 0; this.drawn = 0; this.slow = 4;
    this.layer = document.createElement('canvas'); this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    if (!Pics.orders) { const b = atob(this.D.orders), a = Pics.orders = new Uint32Array(this.D.n); for (let i = 0, j = 0; i < a.length; i++, j += 3) a[i] = b.charCodeAt(j) << 16 | b.charCodeAt(j + 1) << 8 | b.charCodeAt(j + 2); }
    this.seen = true; this.io = new IntersectionObserver((e) => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.wake(); }); this.io.observe(canvas);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas);
  }
  size() {
    const d = Math.min(2, devicePixelRatio || 1), W = this.cv.clientWidth, H = this.cv.clientHeight; if (!W || !H || (W === this.W && H === this.H)) return;
    if (this.W && this.drawn >= this.D.n) this.slow = 0.5; this.W = W; this.H = H; this.d = d; for (const c of [this.cv, this.layer]) { c.width = W * d; c.height = H * d; } this.drawn = 0; this.wake();
  }
  show(k) { if (k === this.k) return; this.k = k; this.t0 = performance.now(); this.wake(); }
  wake() { clearTimeout(this.later); if (!this.raf) this.raf = requestAnimationFrame((n) => this.tick(n)); }
  tick(now) {
    this.raf = 0; if (!this.W || this.k < 0 || !this.seen) return; const t = this.calm.matches ? 99 : Math.max(0, (now - this.t0) / 1000), g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(this.d, 0, 0, this.d, 0, 0);
    const wait = [this.race, this.cases, this.reports, this.days, this.rooms, this.games, this.map][this.k].call(this, g, this.o.box(this.W, this.H, this.k), t);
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
      for (let i = 0; i < n; i++) { g.globalAlpha = i < done ? 1 : 0.2; g.fillStyle = i < done ? color : this.o.ink; g.fillRect(x + (i % cols) * c, y + head + Math.floor(i / cols) * c, q, q); } g.globalAlpha = 1; g.lineWidth = Math.max(1.5, c * 0.12);
      for (const i of this.D.wrong[j]) { const X = x + (i % cols) * c, Y = y + head + Math.floor(i / cols) * c, m = q * 0.24; g.strokeStyle = i < done ? this.o.ground : this.o.ink; g.beginPath(); g.moveTo(X + m, Y + m); g.lineTo(X + q - m, Y + q - m); g.moveTo(X + q - m, Y + m); g.lineTo(X + m, Y + q - m); g.stroke(); }
    });
    return this.calm.matches || slow >= n ? -1 : ms < 3300 ? 0 : 120;
  }
  /* 100 fraud cases, and how many each method covers */
  cases(g, R, t) {
    const gap = R.w < 500 ? 22 : 56, head = 36, s = Math.min(R.h - head, (R.w - gap) / 2), c = s / 10, q = c * 0.82, small = s < 240, y0 = R.y + (R.h - head - s) * (R.w > R.h * 1.7 ? 0 : 0.3);
    [[small ? 'Standard: 14' : 'Standard method: 14', 14, this.o.hot, 26, 0.1], [small ? 'By class: 95' : 'Calibrated by class: 95', 95, this.o.ink, 110, 0.8]].forEach(([name, n, color, speed, wait], j) => {
      const x0 = R.x + j * (s + gap); g.fillStyle = this.o.ink; this.type(g, 700, small ? 16 : 20); g.fillText(name, x0, y0 + 18);
      for (let i = 0; i < 100; i++) { const r = (i * 37 + 11) % 100, on = r < Math.min(n, (t - wait) * speed); g.globalAlpha = on ? 1 : 0.2; g.fillStyle = on ? color : this.o.ink; g.fillRect(x0 + (i % 10) * c, y0 + head + Math.floor(i / 10) * c, q, q); } g.globalAlpha = 1;
    });
    return t < 1.9 ? 0 : -1;
  }
  /* Three rules for "late", counting the same orders */
  reports(g, R, t) {
    const rows = [[6491, 'Arrived after the promised date'], [7826, 'Also counts deliveries on the promised day'], [9563, 'Also counts overdue orders not delivered yet']], e = 1 - Math.pow(1 - Math.min(1, t / 0.9), 3), small = R.w < 480, gap = small ? 26 : R.h * 0.075, h = Math.min((R.h - gap * 2) / 3, 230), bar = Math.max(12, h * 0.13), text = small ? 15 : 18, y0 = R.y + (R.h - h * 3 - gap * 2) / 2;
    rows.forEach(([n, rule], i) => {
      const y = y0 + i * (h + gap), px = (h - bar - text - 20) * 0.84, w = R.w * n / 9563 * e, base = R.w * 6491 / 9563 * e; this.type(g, 700, px * 1.18); g.fillStyle = this.o.ink; g.fillText(Math.round(n * e).toLocaleString('en-US'), R.x - px * 0.04, y + px * 0.92);
      this.type(g, 400, text); g.fillText(rule, R.x, y + h - bar - 11); g.fillRect(R.x, y + h - bar, Math.min(w, base), bar); g.fillStyle = this.o.hot; if (w > base) g.fillRect(R.x + base, y + h - bar, w - base, bar);
    });
    return t < 0.9 ? 0 : -1;
  }
  /* 100 orders: days with the seller, then with the carrier */
  days(g, R, t) {
    const L = this.D.days, max = 45, head = 40, foot = 26, small = R.w < 480, w = R.w, p = (R.h - head - foot) / L.length, th = Math.max(1.5, p * 0.7), X = (v) => R.x + v / max * w, now = Math.min(1, t / 1.6) * max, y0 = R.y + head;
    this.type(g, 400, small ? 14 : 17); let x = R.x; for (const [name, color, a] of [[small ? 'Seller' : 'With the seller', this.o.ink, 0.42], [small ? 'Carrier' : 'With the carrier', this.o.ink, 1], [small ? 'Carrier, late' : 'With the carrier, late order', this.o.hot, 1]]) { g.globalAlpha = a; g.fillStyle = color; g.fillRect(x, R.y + 3, 15, 15); g.globalAlpha = 1; g.fillStyle = this.o.ink; g.fillText(name, x + 23, R.y + 16); x += 23 + g.measureText(name).width + (small ? 16 : 28); }
    this.type(g, 400, small ? 14 : 16, 'center'); for (let v = 10; v <= 40; v += 10) { g.globalAlpha = 0.3; g.fillRect(X(v), y0 - 6, 1, R.h - head - foot + 8); g.globalAlpha = 1; g.fillText(v + (v === 40 ? ' days' : ''), X(v), R.y + R.h - 2); }
    L.forEach(([a, b, late], i) => { const y = y0 + i * p, m = Math.min(a, now), n = Math.min(a + b, now); g.globalAlpha = 0.42; g.fillStyle = this.o.ink; g.fillRect(R.x, y, m / max * w, th); g.globalAlpha = 1; if (n > a) { g.fillStyle = late ? this.o.hot : this.o.ink; g.fillRect(X(a), y, (n - a) / max * w, th); } });
    return t < 1.6 ? 0 : -1;
  }
  /* Where a place lands on the map, in canvas pixels */
  at(lng, lat) { const R = this.o.box(this.cv.clientWidth, this.cv.clientHeight, 6), s = Math.min(R.w / 38.23, R.h / 39.4); return [R.x + (R.w - s * 38.23) * (this.o.align ?? 1) + (lng + 74) / 39.4 * 38.23 * s, R.y + (R.h - s * 39.4) / 2 + (5.4 - lat) * s]; }
  /* Every delivery, one line from seller to customer, yellower where more of them came late */
  map(g, R, t) {
    const D = this.D, N = D.grid, s = Math.min(R.w / 38.23, R.h / 39.4), sx = s * 38.23 / N, sy = s * 39.4 / N, x0 = R.x + (R.w - s * 38.23) * (this.o.align ?? 1), y0 = R.y + (R.h - s * 39.4) / 2, q = Math.min(1, t / this.slow), end = Math.floor(D.n * q * q * (3 - 2 * q)), o = this.layer.getContext('2d');
    if (!Pics.tone) Pics.tone = D.rate.map((r) => { const k = Math.max(0, Math.min(1, (r - 48) / 80)); return `rgb(255,${Math.round(255 - 45 * k)},${Math.round(255 - 235 * k)})`; });
    if (this.drawn < end) {
      if (!this.drawn) { o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, this.layer.width, this.layer.height); } o.setTransform(this.d, 0, 0, this.d, 0, 0); o.lineWidth = Math.max(0.5, Math.min(0.75, s / 30)); o.globalAlpha = 0.075 * Math.min(1, Math.max(0.55, s / 18)); let last = '';
      for (let i = this.drawn; i < end; i++) { const v = Pics.orders[i], a = (v >> 13 & 1023) * 2, c = v & 8191, b = c * 2, tone = Pics.tone[c]; if (tone !== last) o.strokeStyle = last = tone; o.beginPath(); o.moveTo(x0 + D.sell[a] * sx, y0 + D.sell[a + 1] * sy); o.lineTo(x0 + D.cust[b] * sx, y0 + D.cust[b + 1] * sy); o.stroke(); }
      this.drawn = end;
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.layer, 0, 0);
    if (this.burst && t < 1.25) {
      g.setTransform(this.d, 0, 0, this.d, 0, 0); g.lineWidth = 1.5; g.lineCap = 'round'; g.globalAlpha = 0.85 * Math.min(1, (1.25 - t) / 0.45);
      for (let l = 0; l < 2; l++) { g.strokeStyle = l ? this.o.hot : this.o.ink; g.beginPath(); for (let j = 0; j < 520; j++) { const v = Pics.orders[Math.floor((j + 0.5) / 520 * D.n)], c = v & 8191; if ((D.rate[c] > 100) !== !!l) continue; const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, (t - (j * 7 % 20) / 60) / 0.6)), 3), a = (v >> 13 & 1023) * 2, b = c * 2, ax = D.sell[a], ay = D.sell[a + 1]; if (e <= 0) continue; g.moveTo(x0 + ax * sx, y0 + ay * sy); g.lineTo(x0 + (ax + (D.cust[b] - ax) * e) * sx, y0 + (ay + (D.cust[b + 1] - ay) * e) * sy); } g.stroke(); }
      g.globalAlpha = 1;
    } else this.burst = false;
    if (this.o.count) this.o.count(this.drawn); if (q === 1) this.slow = 0.5; return q < 1 || this.burst ? 0 : -1;
  }
  /* The 50 simulated rooms, to scale, with a line from the microphone to each talker */
  rooms(g, R, t) {
    const rs = this.D.rooms, gap = 9; let lo = 2, hi = 60, L;
    const pack = (s) => { let x = 0, y = 0, h = 0; const at = []; for (const r of rs) { const w = r[0] * s, e = r[1] * s; if (x + w > R.w) { x = 0; y += h + gap; h = 0; } at.push([x, y, w, e]); x += w + gap; h = Math.max(h, e); } return { at, h: y + h }; };
    for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2, p = pack(m); if (p.h <= R.h) { lo = m; L = p; } else hi = m; } const s = lo, top = R.y + (R.h - L.h) / 2;
    rs.forEach((r, i) => {
      const a = Math.min(1, (t * 60 - i) / 8); if (a <= 0) return; const [x, y, w, h] = L.at[i], X = R.x + x, Y = top + y, e = Math.min(6, s * 0.5); g.globalAlpha = a; g.strokeStyle = g.fillStyle = this.o.ink; g.lineWidth = 1.5; g.strokeRect(X + 0.75, Y, w, h);
      g.fillRect(X + r[2] * s - e / 2, Y + r[3] * s - e / 2, e, e); g.fillStyle = g.strokeStyle = this.o.hot; g.lineWidth = Math.min(1.5, s * 0.12);
      for (let j = 0; j < 4; j++) { if (t * 60 < i + 14 + j * 6) break; g.beginPath(); g.moveTo(X + r[2] * s, Y + r[3] * s); g.lineTo(X + r[4 + j * 2] * s, Y + r[5 + j * 2] * s); g.stroke(); g.beginPath(); g.arc(X + r[4 + j * 2] * s, Y + r[5 + j * 2] * s, Math.min(4, s * 0.32), 0, 6.3); g.fill(); } g.globalAlpha = 1;
    }); return t < 1.8 ? 0 : -1;
  }
  /* The three games, the most played one largest */
  games(g, R) {
    const I = this.o.games; if (!I) return -1; const gap = 20, label = 30, w = Math.min(R.w, (R.h - label * 2 - gap + gap * 9 / 32) / (27 / 32), 1024), h = w * 9 / 16, w2 = (w - gap) / 2, h2 = w2 * 9 / 16, x = R.x + R.w - w, y = R.y; let wait = false;
    g.imageSmoothingQuality = 'high';
    [[x, y, w, h, 'Defend Your Car From Baddies', '433K+ visits'], [x, y + h + label + gap, w2, h2, 'Sell Apple Juice', '12.9K+ visits'], [x + w2 + gap, y + h + label + gap, w2, h2, 'Build a Pirate Fleet', 'New']].forEach(([X, Y, a, b, name, note], i) => {
      if (I[i].naturalWidth) g.drawImage(I[i], X, Y, a, b); else wait = true; g.fillStyle = this.o.ink; this.type(g, 600, 17); g.fillText(name, X, Y + b + 23); this.type(g, 400, 16, 'right'); g.fillText(note, X + a, Y + b + 23);
    });
    return wait ? 120 : -1;
  }
}
