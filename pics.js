/* The pictures. Each one is drawn from the data or results of a project. */
class Pics {
  constructor(canvas, options) {
    this.cv = canvas; this.o = options; this.g = canvas.getContext('2d'); this.D = window.PICDATA; this.k = -1; this.raf = 0; this.drawn = 0; this.slow = 4;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)');
    this.seen = true; this.io = new IntersectionObserver((e) => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.wake(); }); this.io.observe(canvas);
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas);
  }
  size() {
    const d = Math.min(2, devicePixelRatio || 1), W = this.cv.clientWidth, H = this.cv.clientHeight; if (!W || !H || (W === this.W && H === this.H)) return;
    if (this.W && this.drawn >= this.D.n) this.slow = 0.5; this.W = W; this.H = H; this.d = d; this.cv.width = W * d; this.cv.height = H * d; this.drawn = 0; this.wake();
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
    [['My model: 95.6% right', Math.min(n, Math.floor(ms / 9.1)), this.o.hot], ['Bigger model: 91.2% right', slow, this.o.ink]].forEach(([name, done, color], j) => {
      const x = R.x + (side ? j * (pw + 56) : 0), y = R.y + (side ? 0 : j * (ph + 34)), q = c * 0.8;
      g.fillStyle = color; this.type(g, 700, small ? 17 : 20); g.fillText(name, x, y + 18); this.type(g, 400, small ? 15 : 17, 'right'); g.fillText(done + ' of ' + n + (small ? '' : ' sentences'), x + cols * c - c * 0.2, y + 18);
      for (let i = 0; i < n; i++) { g.globalAlpha = i < done ? 1 : 0.2; g.fillStyle = i < done ? color : this.o.ink; g.fillRect(x + (i % cols) * c, y + head + Math.floor(i / cols) * c, q, q); } g.globalAlpha = 1; g.lineWidth = Math.max(1.5, c * 0.12);
      for (const i of this.D.wrong[j]) { const X = x + (i % cols) * c, Y = y + head + Math.floor(i / cols) * c, m = q * 0.24; g.strokeStyle = i < done ? this.o.ground : this.o.ink; g.beginPath(); g.moveTo(X + m, Y + m); g.lineTo(X + q - m, Y + q - m); g.moveTo(X + q - m, Y + m); g.lineTo(X + m, Y + q - m); g.stroke(); }
    });
    return this.calm.matches || slow >= n ? -1 : ms < 3300 ? 0 : 120;
  }
  /* 100 fraud cases, and how many each method covers */
  cases(g, R, t) {
    const gap = R.w < 500 ? 22 : 56, px = Math.max(50, Math.min(118, R.w * 0.13, R.h * 0.2)), text = R.w < 500 ? 15 : 18, head = px * 0.76 + text + 32, s = Math.min(R.h - head, (R.w - gap) / 2), c = s / 9.82, q = c * 0.82, y0 = R.y + Math.max(0, R.h - head - s) * (R.w < 500 ? 0.4 : 0);
    [['Standard method', 14, this.o.ink, 26, 0.1], [s < 240 ? 'Calibrated separately' : 'Fraud calibrated separately', 95, this.o.hot, 110, 0.7]].forEach(([name, n, color, speed, wait], j) => {
      const x0 = R.x + j * (s + gap), now = Math.round(Math.max(0, Math.min(n, (t - wait) * speed))); g.fillStyle = color; this.type(g, 700, px); g.fillText(now + '%', x0 - px * 0.035, y0 + px * 0.74); g.fillStyle = this.o.ink; this.type(g, 400, text); g.fillText(name, x0, y0 + px * 0.76 + text + 12);
      for (let i = 0; i < 100; i++) { const on = (i * 37 + 11) % 100 < now; g.globalAlpha = on ? 1 : 0.2; g.fillStyle = on ? color : this.o.ink; g.fillRect(x0 + (i % 10) * c, y0 + head + Math.floor(i / 10) * c, q, q); } g.globalAlpha = 1;
    });
    return t < 1.9 ? 0 : -1;
  }
  /* Three rules for "late", counting the same orders */
  reports(g, R, t) {
    const rows = [[6491, 'Report 1: arrived after the promised date'], [7826, 'Report 2: plus arrivals on the promised day'], [9563, 'Report 3: plus overdue, undelivered orders']], e = 1 - Math.pow(1 - Math.min(1, t / 0.9), 3), small = R.w < 480, gap = small ? 26 : R.h * 0.075, h = Math.min((R.h - gap * 2) / 3, 230), bar = Math.max(12, h * 0.13), text = small ? 15 : 18, y0 = R.y + (R.h - h * 3 - gap * 2) / 2;
    rows.forEach(([n, rule], i) => {
      const y = y0 + i * (h + gap), px = (h - bar - text - 20) * 0.84, w = R.w * n / 9563 * e, base = R.w * 6491 / 9563 * e; this.type(g, 700, px * 1.18); g.fillStyle = this.o.ink; const now = Math.round(n * e).toLocaleString('en-US'); g.fillText(now, R.x - px * 0.04, y + px * 0.92); const nx = R.x + g.measureText(now).width + px * 0.1; this.type(g, 500, Math.max(17, px * 0.27)); g.fillText('late orders', nx, y + px * 0.92);
      this.type(g, 400, text); g.fillText(rule, R.x, y + h - bar - 11); g.fillRect(R.x, y + h - bar, Math.min(w, base), bar); g.fillStyle = this.o.hot; if (w > base) g.fillRect(R.x + base, y + h - bar, w - base, bar);
    });
    return t < 0.9 ? 0 : -1;
  }
  /* 100 orders: days with the seller, then with the carrier */
  days(g, R, t) {
    const L = this.D.days, max = 45, head = 40, foot = 26, small = R.w < 480, w = R.w, p = (R.h - head - foot) / L.length, th = Math.max(1.5, p * 0.7), X = (v) => R.x + v / max * w, now = Math.min(1, t / 1.6) * max, y0 = R.y + head;
    this.type(g, 400, small ? 14 : 17); let x = R.x; for (const [name, color, a] of [[small ? 'Seller' : 'With the seller', this.o.ink, 0.42], [small ? 'Carrier' : 'With the carrier', this.o.ink, 1], [small ? 'Carrier, late' : 'With the carrier, late order', this.o.hot, 1]]) { g.globalAlpha = a; g.fillStyle = color; g.fillRect(x, R.y + 3, 15, 15); g.globalAlpha = 1; g.fillStyle = this.o.ink; g.fillText(name, x + 23, R.y + 16); x += 23 + g.measureText(name).width + (small ? 16 : 28); }
    this.type(g, 400, small ? 14 : 16, 'center'); const px = Math.max(34, Math.min(84, w * 0.1)), text = small ? 14 : 17, step = px * 0.96 + text * 1.2 + (small ? 22 : 34), tx = X(small ? 18 : 20) + (small ? 0 : 18);
    for (let v = 10; v <= 40; v += 10) { const y = v > (small ? 10 : 20) ? y0 + step * 2 - 8 : y0 - 6; g.globalAlpha = 0.3; g.fillRect(X(v), y, 1, y0 + R.h - head - foot + 2 - y); g.globalAlpha = 1; g.fillText(v + (v === 40 ? ' days' : ''), X(v), R.y + R.h - 2); }
    L.forEach(([a, b, late], i) => { const y = y0 + i * p, m = Math.min(a, now), n = Math.min(a + b, now); g.globalAlpha = 0.42; g.fillStyle = this.o.ink; g.fillRect(R.x, y, m / max * w, th); g.globalAlpha = 1; if (n > a) { g.fillStyle = late ? this.o.hot : this.o.ink; g.fillRect(X(a), y, (n - a) / max * w, th); } });
    [['8 days', w < 600 ? 'with the carrier, on time' : 'average with the carrier, on-time orders', this.o.ink], ['27 days', w < 600 ? 'with the carrier, late' : 'average with the carrier, late orders', this.o.hot]].forEach(([n, note, color], i) => { const y = y0 + 6 + i * step; g.globalAlpha = Math.max(0, Math.min(1, (t - 0.5 - i * 0.5) / 0.35)); g.fillStyle = color; this.type(g, 700, px); g.fillText(n, tx - px * 0.03, y + px * 0.74); g.fillStyle = this.o.ink; this.type(g, 400, text); g.fillText(note, tx, y + px * 0.96 + text * 1.2); }); g.globalAlpha = 1;
    return t < 1.6 ? 0 : -1;
  }
  /* Longitude and latitude to canvas pixels, with some sea on the right for the labels */
  frame(R) { const s = Math.min(R.w / 42.4, R.h / 39.4); return { s, x: R.x + (R.w - s * 42.4) * (this.o.align ?? 1), y: R.y + (R.h - s * 39.4) / 2 }; }
  at(lng, lat, R) { const f = this.frame(R || this.o.box(this.cv.clientWidth, this.cv.clientHeight, 6)); return [f.x + (lng + 74) / 39.4 * 38.23 * f.s, f.y + (5.4 - lat) * f.s]; }
  /* Deliveries fly from seller to customer in date order, and a dot grows with the orders each place received. Yellower dots are in states where more came late */
  map(g, R, t) {
    const D = this.D, { s, x, y } = this.frame(R), sx = s * 38.23 / D.grid, sy = s * 39.4 / D.grid, X = (v) => x + v * sx, Y = (v) => y + v * sy, done = this.drawn >= D.n, fly = 0.6, ease = (q) => q * q * (3 - 2 * q);
    if (!Pics.tone) Pics.tone = D.rate.map((r) => { const k = Math.max(0, Math.min(1, (r - 45) / 90)); return `rgb(255,${Math.round(255 - 45 * k)},${Math.round(255 - 229 * k)})`; });
    const part = done ? 1 : ease(Math.max(0, Math.min(1, (t - fly) / this.slow)));
    const key = [this.W, this.H, this.d, x, y, s].join(); if (this.landKey !== key) {
      const l = this.land || (this.land = document.createElement('canvas')), o = l.getContext('2d'); this.landKey = key; l.width = this.cv.width; l.height = this.cv.height; o.setTransform(this.d, 0, 0, this.d, 0, 0); o.fillStyle = this.o.ink; o.strokeStyle = this.o.ground; o.lineWidth = Math.max(0.8, s / 13); o.lineJoin = 'round';
      for (const rings of D.land) { o.beginPath(); for (const r of rings) { for (let i = 0; i < r.length; i += 2) o[i ? 'lineTo' : 'moveTo'](X(r[i]), Y(r[i + 1])); o.closePath(); } o.globalAlpha = 0.1; o.fill(); o.globalAlpha = 1; o.stroke(); }
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.land, 0, 0); g.setTransform(this.d, 0, 0, this.d, 0, 0);
    let sum = 0; const least = 0.5 + s / 60, round = part === 1;
    for (let c = 0; c < D.size.length; c++) {
      const n = round ? D.size[c] : Math.floor(D.size[c] * part + c * 0.618 % 1 * Math.min(1, part * 40)); if (!n) continue; sum += n; g.fillStyle = Pics.tone[c];
      const r = Math.max(least, Math.sqrt(n) * s * 0.033), cx = X(D.cust[c * 2]), cy = Y(D.cust[c * 2 + 1]); if (!round && r < 1.7) g.fillRect(cx - r * 0.89, cy - r * 0.89, r * 1.77, r * 1.77); else { g.beginPath(); g.arc(cx, cy, r, 0, 6.3); g.fill(); }
    }
    if (!done && this.slow > 1) {
      g.lineCap = 'round'; g.lineWidth = Math.max(1, s / 13);
      for (let j = 0; j < 900; j++) {
        const u = (j + 0.5) / 900, q = (t - this.slow * (0.5 - Math.sin(Math.asin(1 - 2 * u) / 3))) / fly; if (q <= 0 || q >= 1) continue;
        const c = D.fly[j * 3 + 2], ax = X(D.fly[j * 3]), ay = Y(D.fly[j * 3 + 1]), dx = X(D.cust[c * 2]) - ax, dy = Y(D.cust[c * 2 + 1]) - ay, h = ease(q), l = ease(Math.max(0, q - 0.22));
        g.globalAlpha = 0.9; g.strokeStyle = Pics.tone[c]; g.beginPath(); g.moveTo(ax + dx * l, ay + dy * l); g.lineTo(ax + dx * h, ay + dy * h); g.stroke();
      }
      g.globalAlpha = 1;
    }
    this.drawn = Math.min(sum, D.n); const show = done ? 1 : Math.max(0, Math.min(1, (t - this.slow * 0.75) / 0.5)), px = Math.max(11, Math.min(15, s * 0.76));
    if (show) for (const [name, late, lng, lat] of Pics.places) { const [mx, ly] = this.at(lng, lat, R); g.globalAlpha = show; g.fillStyle = this.o.ink; this.type(g, 700, px); const lx = Math.min(mx, this.W - Math.max(g.measureText(name).width, px * 4.9) - 1); g.fillText(name, lx, ly); this.type(g, 500, px); g.fillText(late + '% late', lx, ly + px * 1.28); g.globalAlpha = 1; }
    if (this.o.count) this.o.count(this.drawn); if (this.drawn >= D.n) this.slow = 0.5; return this.drawn < D.n || show < 1 ? 0 : -1;
  }
  /* The 50 simulated rooms, to scale and largest first, with a line from the microphones to each talker */
  rooms(g, R, t) {
    const rs = Pics.sorted || (Pics.sorted = [...this.D.rooms].sort((a, b) => b[1] - a[1])), small = R.w < 480, gap = small ? 7 : 10, head = 38, H = R.h - head - 3; let lo = 2, hi = 60, L;
    const pack = (s) => { const rows = []; let row = [], x = 0; rs.forEach((r) => { const w = r[0] * s; if (row.length && x + w > R.w) { rows.push(row); row = []; x = 0; } row.push(r); x += w + gap; }); rows.push(row); return { rows, h: rows.reduce((h, q) => h + q[0][1] * s, 0) + gap * (rows.length - 1) }; };
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, p = pack(m); if (p.h <= H) { lo = m; L = p; } else hi = m; }
    let s = lo, best = 1e9; for (let k = 0; k <= 60; k++) { const m = lo * (1 - k * 0.003), p = pack(m), loose = Math.max(...p.rows.map((q) => (R.w - q.reduce((w, r) => w + r[0] * m, 0)) / Math.max(1, q.length - 1))) + k * 0.12; if (loose < best) { best = loose; s = m; L = p; } }
    const air = gap + Math.min(gap * 2, (H - L.h) / Math.max(1, L.rows.length - 1)); let i = 0, Y = R.y + head, space = gap;
    this.type(g, 400, small ? 14 : 17); g.fillStyle = this.o.ink; g.fillRect(R.x, R.y + 6, 9, 9); g.fillText('Microphones', R.x + 18, R.y + 16); const kx = R.x + 18 + g.measureText('Microphones').width + (small ? 20 : 30); g.fillStyle = this.o.hot; g.beginPath(); g.arc(kx + 5, R.y + 10.5, 5, 0, 6.3); g.fill(); g.fillStyle = this.o.ink; g.fillText('Talker', kx + 19, R.y + 16);
    for (const row of L.rows) {
      const used = row.reduce((w, r) => w + r[0] * s, 0), full = (R.w - 1.5 - used) / Math.max(1, row.length - 1); if (full < gap * 5) space = full; let X = R.x;
      for (const r of row) {
        const a = Math.min(1, (t * 60 - i) / 8), k = i++; if (a > 0) {
          const e = Math.min(6, s * 0.5); g.globalAlpha = a; g.strokeStyle = g.fillStyle = this.o.ink; g.lineWidth = 1.5; g.strokeRect(X + 0.75, Y + 0.75, r[0] * s, r[1] * s); g.fillStyle = g.strokeStyle = this.o.hot; g.lineWidth = Math.min(1.5, s * 0.12);
          for (let j = 0; j < 4; j++) { if (t * 60 < k + 14 + j * 6) break; g.beginPath(); g.moveTo(X + r[2] * s, Y + r[3] * s); g.lineTo(X + r[4 + j * 2] * s, Y + r[5 + j * 2] * s); g.stroke(); g.beginPath(); g.arc(X + r[4 + j * 2] * s, Y + r[5 + j * 2] * s, Math.min(4, s * 0.32), 0, 6.3); g.fill(); }
          g.fillStyle = this.o.ink; g.fillRect(X + r[2] * s - e / 2, Y + r[3] * s - e / 2, e, e); g.globalAlpha = 1;
        } X += r[0] * s + space;
      } Y += row[0][1] * s + air;
    } return t < 1.8 ? 0 : -1;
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
/* Share of deliveries that came late, and where to write it */
Pics.places = [['Maranhão', 17.3, -43.4, -0.4], ['Alagoas', 21.5, -36.2, -12.3], ['Rio de Janeiro', 12.1, -39.9, -22.7], ['São Paulo', 4.5, -45.2, -26.4]];
