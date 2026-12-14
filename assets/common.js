/* Shared helpers: model list, data generators, canvas plotting, UI controls */
(function () {
  const ML = (window.ML = {});

  ML.MODELS = [
    { slug: 'linear-regression', name: 'Linear Regression', th: 'การถดถอยเชิงเส้น', cat: 'supervised', type: 'Supervised · Regression', icon: '📈', desc: 'ลากเส้น (หรือเส้นโค้งพหุนาม) ที่ทำให้ค่าความคลาดเคลื่อนกำลังสองน้อยที่สุด' },
    { slug: 'decision-tree', name: 'Decision Tree', th: 'ต้นไม้ตัดสินใจ', cat: 'supervised', type: 'Supervised · Classification', icon: '🌳', desc: 'แบ่งข้อมูลด้วยคำถามใช่/ไม่ใช่ทีละขั้น จนได้กลุ่มที่บริสุทธิ์' },
    { slug: 'random-forest', name: 'Random Forest', th: 'ป่าสุ่ม', cat: 'supervised', type: 'Supervised · Ensemble', icon: '🌲', desc: 'รวมต้นไม้หลายต้นที่ฝึกบนข้อมูลสุ่ม แล้วโหวตผลลัพธ์ ลด overfitting' },
    { slug: 'mlp', name: 'MLP / ANN', th: 'โครงข่ายประสาทเทียมหลายชั้น', cat: 'deep', type: 'Deep Learning · Classification', icon: '🧠', desc: 'นิวรอนหลายชั้นเรียนรู้ขอบเขตตัดสินใจที่ไม่เป็นเชิงเส้นผ่าน backpropagation' },
    { slug: 'rnn', name: 'RNN', th: 'โครงข่ายประสาทแบบวนซ้ำ', cat: 'deep', type: 'Deep Learning · Sequence', icon: '🔁', desc: 'ประมวลผลข้อมูลลำดับ โดยส่งต่อ hidden state จากขั้นเวลาหนึ่งไปอีกขั้น' },
    { slug: 'lstm', name: 'LSTM', th: 'หน่วยความจำระยะสั้นแบบยาว', cat: 'deep', type: 'Deep Learning · Sequence', icon: '🧬', desc: 'RNN ที่มี gate ควบคุมหน่วยความจำ จำรูปแบบระยะยาวได้ดีกว่า' },
    { slug: 'transformer', name: 'Transformer', th: 'ทรานส์ฟอร์มเมอร์', cat: 'deep', type: 'Deep Learning · Attention', icon: '⚡', desc: 'ใช้ self-attention ให้ทุกโทเคนมองเห็นกันทั้งลำดับพร้อมกัน' },
    { slug: 'svm', name: 'SVM', th: 'ซัพพอร์ตเวกเตอร์แมชชีน', cat: 'supervised', type: 'Supervised · Classification', icon: '📐', desc: 'หาเส้นแบ่งที่มีระยะขอบ (margin) กว้างที่สุด ใช้ kernel กับข้อมูลไม่เชิงเส้น' },
    { slug: 'knn', name: 'kNN', th: 'เพื่อนบ้านใกล้ที่สุด k ตัว', cat: 'supervised', type: 'Supervised · Instance-based', icon: '📍', desc: 'ทำนายจากการโหวตของจุดข้อมูลที่ใกล้ที่สุด k จุด ไม่มีขั้นตอนฝึก' },
    { slug: 'kmeans', name: 'K-Means', th: 'การจัดกลุ่ม K ค่าเฉลี่ย', cat: 'unsupervised', type: 'Unsupervised · Clustering', icon: '🎯', desc: 'แบ่งข้อมูลเป็น K กลุ่ม โดยย้ายจุดศูนย์กลางซ้ำ ๆ จนลู่เข้า' },
  ];
  // line icons (stroke uses currentColor)
  const S = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const ICONS = {
    'linear-regression': S('<path d="M3 20h18M3 20V4"/><path d="M5 17L19 6" stroke="#8b9cff"/><circle cx="7" cy="13" r="1.2"/><circle cx="11" cy="12" r="1.2"/><circle cx="14" cy="8" r="1.2"/><circle cx="17" cy="9" r="1.2"/>'),
    'decision-tree': S('<rect x="9" y="3" width="6" height="4" rx="1"/><rect x="3" y="15" width="6" height="4" rx="1"/><rect x="15" y="15" width="6" height="4" rx="1"/><path d="M12 7v4M6 15v-4h12v4" stroke="#8b9cff"/>'),
    'random-forest': S('<path d="M6 3l-4 7h8z"/><path d="M18 3l-4 7h8z"/><path d="M12 9l-4 7h8z" stroke="#8b9cff"/><path d="M6 10v4M18 10v4M12 16v5"/>'),
    mlp: S('<circle cx="4" cy="7" r="1.6"/><circle cx="4" cy="17" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="20" cy="12" r="1.6"/><path d="M5.5 7.5l5 -2M5.5 7.5l5 4M5.5 16.5l5-4M5.5 16.5l5 2M13.5 5.5l5 6M13.5 12h5M13.5 18.5l5-6" stroke="#8b9cff"/>'),
    rnn: S('<rect x="8" y="9" width="8" height="6" rx="1.5"/><path d="M12 9V6a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v6h-2" stroke="#8b9cff"/><path d="M12 15v5M3 12h5"/>'),
    lstm: S('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M4 10h16" stroke="#8b9cff"/><circle cx="8" cy="14" r="1.3"/><circle cx="12" cy="14" r="1.3"/><circle cx="16" cy="14" r="1.3"/>'),
    transformer: S('<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="3" y="16" width="5" height="5" rx="1"/><rect x="16" y="3" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/><path d="M8 5.5h8M8 18.5h8M5.5 8v8M18.5 8v8M8 8l8 8M16 8l-8 8" stroke="#8b9cff"/>'),
    svm: S('<path d="M4 20L20 4" stroke="#8b9cff"/><path d="M4 14L14 4M10 20L20 10" stroke-dasharray="2 2"/><circle cx="6" cy="7" r="1.3"/><circle cx="9" cy="5" r="1.3"/><circle cx="18" cy="16" r="1.3"/><circle cx="15" cy="19" r="1.3"/>'),
    knn: S('<circle cx="12" cy="12" r="7" stroke-dasharray="2 2"/><circle cx="12" cy="12" r="1.8" stroke="#8b9cff"/><circle cx="7" cy="9" r="1.2"/><circle cx="15" cy="7" r="1.2"/><circle cx="16" cy="15" r="1.2"/><circle cx="21" cy="4" r="1.2"/><circle cx="3" cy="20" r="1.2"/>'),
    kmeans: S('<circle cx="7" cy="8" r="1.1"/><circle cx="5" cy="11" r="1.1"/><circle cx="9" cy="11" r="1.1"/><circle cx="16" cy="6" r="1.1"/><circle cx="19" cy="9" r="1.1"/><circle cx="14" cy="17" r="1.1"/><circle cx="18" cy="18" r="1.1"/><path d="M7 9.5l0 0M15.5 15.5l1 1" /><path d="M6 6.5l2 2M8 6.5l-2 2M16.3 7.2l2 2M18.3 7.2l-2 2M15 16l2 2M17 16l-2 2" stroke="#8b9cff"/>'),
  };
  ML.MODELS.forEach((m) => (m.icon = ICONS[m.slug]));

  /* ---------------- visual effects ---------------- */
  ML.fx = function (o = {}) {
    const bg = document.createElement('div');
    bg.className = 'bg-fx';
    bg.innerHTML = '<div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div><div class="grid-lines"></div>';
    document.body.prepend(bg);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // animated neural-network particle field
    if (!reduce && o.particles) {
      const cv = document.createElement('canvas'); cv.id = 'net'; document.body.prepend(cv);
      const cx = cv.getContext('2d'); let W, H, pts = [];
      const mouse = { x: -999, y: -999 };
      const density = o.dense ? 11000 : 22000;
      const init = () => {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.min(70, Math.round((W * H) / density));
        pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 1.4 + 0.6 }));
      };
      init(); window.addEventListener('resize', init);
      window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
      const D = 130;
      const tick = () => {
        cx.clearRect(0, 0, W, H);
        for (const p of pts) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
          const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (dm < 160) { p.x += (p.x - mouse.x) / dm * 0.6; p.y += (p.y - mouse.y) / dm * 0.6; }
        }
        for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < D) { cx.strokeStyle = `rgba(160,170,210,${(1 - d / D) * 0.12})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
        }
        for (const p of pts) { cx.fillStyle = 'rgba(200,210,235,.35)'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill(); }
        requestAnimationFrame(tick);
      };
      tick();
    }
    // reveal on scroll
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08 });
    document.querySelectorAll('.card, .hero, .reveal').forEach((e) => { e.classList.add('reveal'); io.observe(e); });
    // spotlight on cards
    document.addEventListener('mousemove', (e) => {
      const c = e.target.closest && e.target.closest('.mcard'); if (!c) return;
      const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.left + 'px'); c.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  };

  /* ---------------- topbar / nav ---------------- */
  ML.renderTopbar = function (slug) {
    const bar = document.createElement('header');
    bar.className = 'topbar';
    const i = ML.MODELS.findIndex((m) => m.slug === slug);
    const root = slug ? '../' : '';
    let nav = '';
    if (slug) {
      const prev = ML.MODELS[(i - 1 + ML.MODELS.length) % ML.MODELS.length];
      const next = ML.MODELS[(i + 1) % ML.MODELS.length];
      nav = `<a href="${root}index.html">☰ ทุกโมเดล</a><a href="${prev.slug}.html">← ${prev.name}</a><a href="${next.slug}.html">${next.name} →</a>`;
    }
    bar.innerHTML = `<div class="topbar-in"><a class="brand" href="${root}index.html"><span class="brand-dot"></span>ML Model Portal</a><nav class="topnav">${nav}</nav></div>`;
    document.body.prepend(bar);
  };

  /* ---------------- random ---------------- */
  ML.rng = function (seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  ML.randn = function (r) {
    let u = 0; while (u === 0) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
  };
  ML.shuffle = function (arr, r) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };

  /* ---------------- datasets ---------------- */
  ML.CLASS_TYPES = [
    { value: 'blobs', label: 'กลุ่มก้อน (Blobs)' },
    { value: 'moons', label: 'พระจันทร์เสี้ยว (Moons)' },
    { value: 'circles', label: 'วงกลมซ้อน (Circles)' },
    { value: 'xor', label: 'XOR' },
    { value: 'spiral', label: 'เกลียว (Spiral)' },
  ];

  // two-class 2D data in roughly [-1.3, 1.3]^2
  ML.classData = function (type, n = 200, noise = 0.15, seed = 1) {
    const r = ML.rng(seed * 7919 + 13), X = [], y = [];
    const g = () => ML.randn(r) * noise;
    for (let i = 0; i < n; i++) {
      let c = i % 2, px, py;
      if (type === 'blobs') {
        px = (c ? 0.5 : -0.5) + ML.randn(r) * (0.22 + noise * 0.8);
        py = (c ? 0.4 : -0.4) + ML.randn(r) * (0.22 + noise * 0.8);
      } else if (type === 'moons') {
        const t = Math.PI * r();
        if (c === 0) { px = Math.cos(t) - 0.5; py = Math.sin(t) - 0.25; }
        else { px = 0.5 - Math.cos(t); py = 0.25 - Math.sin(t); }
        px = px * 0.75 + g(); py = py * 0.75 + g();
      } else if (type === 'circles') {
        const t = 2 * Math.PI * r(), rad = c ? 0.95 : 0.42;
        px = rad * Math.cos(t) + g(); py = rad * Math.sin(t) + g();
      } else if (type === 'xor') {
        do { px = r() * 2.2 - 1.1; py = r() * 2.2 - 1.1; } while (Math.abs(px) < 0.06 || Math.abs(py) < 0.06);
        c = px * py > 0 ? 1 : 0;
        px += g() * 0.7; py += g() * 0.7;
      } else { // spiral
        const k = Math.floor(i / 2), m = Math.ceil(n / 2);
        const t = (k / m) * 2.6 * Math.PI + 0.3;
        const rad = 0.08 + (t / (2.6 * Math.PI)) * 1.05;
        px = rad * Math.cos(t + c * Math.PI) + g() * 0.5;
        py = rad * Math.sin(t + c * Math.PI) + g() * 0.5;
      }
      X.push([px, py]); y.push(c);
    }
    return { X, y };
  };

  ML.split = function (data, testFrac = 0.3, seed = 3) {
    const idx = ML.shuffle([...data.X.keys()], ML.rng(seed));
    const nt = Math.round(idx.length * testFrac);
    const pick = (ids) => ({ X: ids.map((i) => data.X[i]), y: ids.map((i) => data.y[i]) });
    return { test: pick(idx.slice(0, nt)), train: pick(idx.slice(nt)) };
  };

  ML.REG_TYPES = [
    { value: 'linear', label: 'เชิงเส้น (Linear)' },
    { value: 'quadratic', label: 'กำลังสอง (Quadratic)' },
    { value: 'sine', label: 'คลื่นไซน์ (Sine)' },
    { value: 'outliers', label: 'มีค่าผิดปกติ (Outliers)' },
  ];
  ML.regTrue = function (type, x) {
    if (type === 'linear' || type === 'outliers') return 0.7 * x + 0.1;
    if (type === 'quadratic') return 1.3 * x * x - 0.55;
    return 0.8 * Math.sin(3.2 * x);
  };
  ML.regData = function (type, n = 60, noise = 0.15, seed = 1) {
    const r = ML.rng(seed * 104729 + 7), pts = [];
    for (let i = 0; i < n; i++) {
      const x = r() * 2 - 1;
      let y = ML.regTrue(type, x) + ML.randn(r) * noise;
      if (type === 'outliers' && r() < 0.1) y += (r() < 0.5 ? -1 : 1) * (0.8 + r() * 0.6);
      pts.push([x, y]);
    }
    pts.sort((a, b) => a[0] - b[0]);
    return { x: pts.map((p) => p[0]), y: pts.map((p) => p[1]) };
  };

  ML.CLUSTER_TYPES = [
    { value: 'blobs3', label: '3 กลุ่มชัดเจน' },
    { value: 'blobs5', label: '5 กลุ่ม' },
    { value: 'aniso', label: 'กลุ่มยืด (Anisotropic)' },
    { value: 'density', label: 'ความหนาแน่นต่างกัน' },
    { value: 'moons', label: 'พระจันทร์เสี้ยว' },
    { value: 'uniform', label: 'สุ่มกระจาย (ไม่มีกลุ่ม)' },
  ];
  ML.clusterData = function (type, n = 300, seed = 1) {
    const r = ML.rng(seed * 31337 + 1), X = [];
    const centers = (k) => {
      const cs = [];
      while (cs.length < k) {
        const c = [r() * 1.8 - 0.9, r() * 1.8 - 0.9];
        if (cs.every((d) => Math.hypot(d[0] - c[0], d[1] - c[1]) > 0.55)) cs.push(c);
      }
      return cs;
    };
    if (type === 'blobs3' || type === 'blobs5') {
      const cs = centers(type === 'blobs3' ? 3 : 5);
      for (let i = 0; i < n; i++) { const c = cs[i % cs.length]; X.push([c[0] + ML.randn(r) * 0.16, c[1] + ML.randn(r) * 0.16]); }
    } else if (type === 'aniso') {
      const cs = [[-0.6, 0.5], [0.4, 0.55], [0, -0.55]];
      for (let i = 0; i < n; i++) {
        const c = cs[i % 3], a = ML.randn(r) * 0.42, b = ML.randn(r) * 0.07;
        X.push([c[0] + a * 0.8 - b * 0.6, c[1] + a * 0.35 + b * 0.8]);
      }
    } else if (type === 'density') {
      const cs = [[-0.55, 0.3, 0.32, 0.5], [0.55, 0.45, 0.07, 0.25], [0.35, -0.6, 0.12, 0.25]];
      for (let i = 0; i < n; i++) {
        const u = r(); const c = u < cs[0][3] ? cs[0] : u < cs[0][3] + cs[1][3] ? cs[1] : cs[2];
        X.push([c[0] + ML.randn(r) * c[2], c[1] + ML.randn(r) * c[2]]);
      }
    } else if (type === 'moons') {
      const d = ML.classData('moons', n, 0.07, seed);
      return d.X;
    } else {
      for (let i = 0; i < n; i++) X.push([r() * 2.4 - 1.2, r() * 2.4 - 1.2]);
    }
    return X;
  };

  ML.SERIES_TYPES = [
    { value: 'sine', label: 'คลื่นไซน์' },
    { value: 'mix', label: 'ผสม 2 ความถี่' },
    { value: 'square', label: 'คลื่นสี่เหลี่ยม' },
    { value: 'saw', label: 'ฟันเลื่อย' },
    { value: 'season', label: 'แนวโน้ม + ฤดูกาล' },
    { value: 'noisy', label: 'ไซน์มีสัญญาณรบกวน' },
  ];
  ML.seriesData = function (type, len = 300, seed = 1) {
    const r = ML.rng(seed * 7 + 5), s = [];
    for (let t = 0; t < len; t++) {
      let v;
      if (type === 'sine') v = Math.sin((2 * Math.PI * t) / 30);
      else if (type === 'mix') v = 0.6 * Math.sin((2 * Math.PI * t) / 40) + 0.4 * Math.sin((2 * Math.PI * t) / 11);
      else if (type === 'square') v = Math.sin((2 * Math.PI * t) / 36) >= 0 ? 0.8 : -0.8;
      else if (type === 'saw') v = ((t % 25) / 25) * 1.6 - 0.8;
      else if (type === 'season') v = -0.7 + (1.1 * t) / len + 0.35 * Math.sin((2 * Math.PI * t) / 24);
      else v = Math.sin((2 * Math.PI * t) / 30) + ML.randn(r) * 0.18;
      s.push(v);
    }
    return s;
  };

  /* ---------------- colours ---------------- */
  ML.C0 = [77, 141, 255];
  ML.C1 = [255, 138, 61];
  ML.PALETTE = ['#4d8dff', '#ff8a3d', '#34d399', '#f472b6', '#a78bfa', '#22d3ee', '#facc15', '#94a3b8', '#fb7185', '#2dd4bf'];
  ML.BG = '#0a0f1e'; ML.BGRGB = [10, 15, 30];
  ML.hexToRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  ML.rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  /* ---------------- plotting ---------------- */
  class Plot {
    constructor(canvas, o = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.aspect = o.aspect || 1;
      this.pad = Object.assign({ l: 0, r: 0, t: 0, b: 0 }, o.pad || {});
      this.axes = !!o.axes;
      this.setDomain(...(o.domain || [-1.5, 1.5, -1.5, 1.5]));
      this.resize();
      if (!ML._plots) { ML._plots = []; window.addEventListener('resize', () => ML._plots.forEach((p) => p.onresize && p.onresize())); }
      if (!o.noTrack) ML._plots.push(this);
    }
    setDomain(x0, x1, y0, y1) { this.x0 = x0; this.x1 = x1; this.y0 = y0; this.y1 = y1; }
    resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = this.canvas.clientWidth || 600;
      const h = Math.round(w * this.aspect);
      this.canvas.style.height = h + 'px';
      this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.W = w; this.H = h;
    }
    get iw() { return this.W - this.pad.l - this.pad.r; }
    get ih() { return this.H - this.pad.t - this.pad.b; }
    sx(x) { return this.pad.l + ((x - this.x0) / (this.x1 - this.x0)) * this.iw; }
    sy(y) { return this.pad.t + this.ih - ((y - this.y0) / (this.y1 - this.y0)) * this.ih; }
    ix(px) { return this.x0 + ((px - this.pad.l) / this.iw) * (this.x1 - this.x0); }
    iy(py) { return this.y0 + ((this.pad.t + this.ih - py) / this.ih) * (this.y1 - this.y0); }
    clear() {
      const c = this.ctx;
      c.clearRect(0, 0, this.W, this.H);
      c.fillStyle = ML.BG; c.fillRect(0, 0, this.W, this.H);
      if (this.axes) this.drawAxes();
    }
    static ticks(a, b, n = 5) {
      const span = b - a, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
      const err = step0 / mag, step = mag * (err >= 5 ? 5 : err >= 2 ? 2 : 1);
      const out = []; for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(10));
      return out;
    }
    drawAxes() {
      const c = this.ctx;
      c.save(); c.font = '11px system-ui,sans-serif'; c.fillStyle = '#69728a'; c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1;
      const fmt = (v) => (Math.abs(v) >= 1000 ? v.toExponential(0) : Math.abs(v) < 0.01 && v !== 0 ? v.toExponential(0) : +v.toFixed(3) + '');
      c.textAlign = 'right'; c.textBaseline = 'middle';
      for (const v of Plot.ticks(this.y0, this.y1, 4)) { const y = this.sy(v); c.beginPath(); c.moveTo(this.pad.l, y); c.lineTo(this.W - this.pad.r, y); c.stroke(); c.fillText(fmt(v), this.pad.l - 5, y); }
      c.textAlign = 'center'; c.textBaseline = 'top';
      for (const v of Plot.ticks(this.x0, this.x1, 6)) { const x = this.sx(v); c.beginPath(); c.moveTo(x, this.pad.t); c.lineTo(x, this.H - this.pad.b); c.stroke(); c.fillText(fmt(v), x, this.H - this.pad.b + 4); }
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.strokeRect(this.pad.l, this.pad.t, this.iw, this.ih);
      c.restore();
    }
    // fn(x,y) -> probability of class 1 (0..1) OR [r,g,b] array
    region(fn, res = 90, strength = 0.3) {
      if (!this._off) { this._off = document.createElement('canvas'); }
      const off = this._off; off.width = res; off.height = res;
      const oc = off.getContext('2d'), img = oc.createImageData(res, res), d = img.data;
      for (let j = 0; j < res; j++) {
        const y = this.y1 - ((j + 0.5) / res) * (this.y1 - this.y0);
        for (let i = 0; i < res; i++) {
          const x = this.x0 + ((i + 0.5) / res) * (this.x1 - this.x0);
          const v = fn(x, y), k = (j * res + i) * 4;
          let col, a;
          if (Array.isArray(v)) { col = v; a = strength; }
          else { const p = Math.min(1, Math.max(0, v)); col = p >= 0.5 ? ML.C1 : ML.C0; a = 0.05 + strength * Math.abs(p - 0.5) * 2; }
          const B = ML.BGRGB; d[k] = Math.round(B[0] + (col[0] - B[0]) * a); d[k + 1] = Math.round(B[1] + (col[1] - B[1]) * a); d[k + 2] = Math.round(B[2] + (col[2] - B[2]) * a); d[k + 3] = 255;
        }
      }
      oc.putImageData(img, 0, 0);
      const c = this.ctx; c.save(); c.imageSmoothingEnabled = true;
      c.drawImage(off, this.pad.l, this.pad.t, this.iw, this.ih); c.restore();
    }
    // marching squares contour of fn at given level
    contour(fn, level = 0, o = {}) {
      const res = o.res || 80, G = [];
      for (let j = 0; j <= res; j++) { const row = []; const y = this.y0 + (j / res) * (this.y1 - this.y0); for (let i = 0; i <= res; i++) row.push(fn(this.x0 + (i / res) * (this.x1 - this.x0), y) - level); G.push(row); }
      const c = this.ctx; c.save(); c.strokeStyle = o.color || '#ffffff'; c.lineWidth = o.width || 2; c.setLineDash(o.dash || []); c.beginPath();
      const P = (i, j) => [this.sx(this.x0 + (i / res) * (this.x1 - this.x0)), this.sy(this.y0 + (j / res) * (this.y1 - this.y0))];
      const lerp = (a, b, va, vb) => { const t = va / (va - vb); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) {
        const v = [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]];
        const p = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
        const pts = [];
        for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a < 0) !== (b < 0)) pts.push(lerp(p[e], p[(e + 1) % 4], a, b)); }
        for (let q = 0; q + 1 < pts.length; q += 2) { c.moveTo(pts[q][0], pts[q][1]); c.lineTo(pts[q + 1][0], pts[q + 1][1]); }
      }
      c.stroke(); c.restore();
    }
    points(X, y, o = {}) {
      const c = this.ctx, r = o.r || 4.2;
      c.save();
      for (let i = 0; i < X.length; i++) {
        const col = o.colors ? o.colors[i] : y == null ? '#cbd5e1' : y[i] ? ML.rgb(ML.C1) : ML.rgb(ML.C0);
        c.beginPath(); c.arc(this.sx(X[i][0]), this.sy(X[i][1]), r, 0, 2 * Math.PI);
        if (o.hollow) { c.fillStyle = ML.BG; c.fill(); c.lineWidth = 2; c.strokeStyle = col; c.stroke(); }
        else { c.fillStyle = col; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(6,10,20,.85)'; c.stroke(); }
      }
      c.restore();
    }
    line(xs, ys, o = {}) {
      const c = this.ctx; c.save(); c.strokeStyle = o.color || '#e8ebf4'; c.lineWidth = o.width || 2; c.setLineDash(o.dash || []); c.lineJoin = 'round';
      c.beginPath(); let started = false;
      for (let i = 0; i < xs.length; i++) {
        if (ys[i] == null || !isFinite(ys[i])) { started = false; continue; }
        const X = this.sx(xs[i]), Y = this.sy(Math.max(this.y0 - 10, Math.min(this.y1 + 10, ys[i])));
        if (!started) { c.moveTo(X, Y); started = true; } else c.lineTo(X, Y);
      }
            c.stroke(); c.restore();
    }
    clip(fn) { const c = this.ctx; c.save(); c.beginPath(); c.rect(this.pad.l, this.pad.t, this.iw, this.ih); c.clip(); fn(); c.restore(); }
  }
  ML.Plot = Plot;

  // simple loss / metric chart
  ML.lineChart = function (plot, series, o = {}) {
    let n = 0, lo = Infinity, hi = -Infinity;
    for (const s of series) { n = Math.max(n, s.data.length); for (const v of s.data) if (isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    if (o.logY) { lo = Math.log10(Math.max(lo, 1e-6)); hi = Math.log10(Math.max(hi, 1e-6)); }
    if (o.zero && !o.logY) lo = Math.min(0, lo);
    if (hi - lo < 1e-9) { hi += 0.5; lo -= 0.5; }
    const padY = (hi - lo) * 0.08;
    plot.setDomain(0, Math.max(n - 1, 1), lo - (o.zero ? 0 : padY), hi + padY);
    plot.clear();
    for (const s of series) {
      const xs = s.data.map((_, i) => i), ys = o.logY ? s.data.map((v) => Math.log10(Math.max(v, 1e-6))) : s.data;
      plot.line(xs, ys, { color: s.color, width: 2 });
    }
    if (o.label) { const c = plot.ctx; c.save(); c.font = '11px system-ui'; c.fillStyle = '#97a0b6'; c.fillText(o.label, plot.pad.l + 6, plot.pad.t + 12); c.restore(); }
  };

  /* ---------------- UI controls ---------------- */
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  ML.el = el;
  const fmtNum = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? +v.toFixed(1) + '' : Math.abs(v) >= 0.01 || v === 0 ? +v.toFixed(3) + '' : v.toExponential(1));

  ML.slider = function (parent, o, onChange) {
    const w = el('div', 'ctrl');
    const lab = el('label', null, `<span>${o.label}</span><span class="val"></span>`);
    const inp = el('input'); inp.type = 'range'; inp.min = o.min; inp.max = o.max; inp.step = o.step || 1;
    const toVal = (raw) => (o.log ? Math.pow(10, +raw) : +raw);
    const toRaw = (v) => (o.log ? Math.log10(v) : v);
    inp.value = toRaw(o.value);
    const fmt = o.fmt || fmtNum;
    const upd = () => { lab.querySelector('.val').textContent = fmt(toVal(inp.value)); };
    inp.addEventListener('input', () => { upd(); onChange && onChange(toVal(inp.value)); });
    w.append(lab, inp); if (o.hint) w.append(el('div', 'hint', o.hint));
    parent.append(w); upd();
    return { get: () => toVal(inp.value), set: (v) => { inp.value = toRaw(v); upd(); }, el: w, input: inp, setMax: (m) => { inp.max = m; upd(); } };
  };
  ML.select = function (parent, o, onChange) {
    const w = el('div', 'ctrl');
    w.append(el('label', null, `<span>${o.label}</span>`));
    const s = el('select');
    for (const [v, t] of o.options) { const op = el('option', null, t); op.value = v; s.append(op); }
    s.value = o.value;
    s.addEventListener('change', () => onChange && onChange(s.value));
    w.append(s); if (o.hint) w.append(el('div', 'hint', o.hint));
    parent.append(w);
    return { get: () => s.value, set: (v) => (s.value = v), el: w };
  };
  ML.check = function (parent, o, onChange) {
    const w = el('div', 'ctrl');
    const l = el('label', 'check'); const i = el('input'); i.type = 'checkbox'; i.checked = !!o.value;
    l.append(i, document.createTextNode(o.label)); w.append(l);
    if (o.hint) w.append(el('div', 'hint', o.hint));
    i.addEventListener('change', () => onChange && onChange(i.checked));
    parent.append(w);
    return { get: () => i.checked, set: (v) => (i.checked = v), el: w };
  };
  ML.chips = function (parent, options, value, onChange) {
    const w = el('div', 'chips'); const btns = [];
    for (const o of options) {
      const b = el('button', 'chip' + (o.value === value ? ' on' : ''), o.label); b.type = 'button';
      b.addEventListener('click', () => { btns.forEach((x) => x.classList.remove('on')); b.classList.add('on'); onChange(o.value); });
      btns.push(b); w.append(b);
    }
    parent.append(w); return w;
  };
  ML.group = function (parent, title) { const g = el('div', 'ctrl-group'); if (title) g.append(el('div', 'gtitle', title)); parent.append(g); return g; };
  ML.button = function (parent, label, onClick, ghost) { const b = el('button', 'btn' + (ghost ? ' ghost' : ''), label); b.type = 'button'; b.addEventListener('click', onClick); parent.append(b); return b; };
  ML.metrics = function (parent, items) {
    const w = el('div', 'metrics'), map = {};
    for (const [k, label] of items) { const m = el('div', 'metric', `<div class="k">${label}</div><div class="v">–</div>`); map[k] = m.querySelector('.v'); w.append(m); }
    parent.append(w);
    return (k, v) => { if (map[k]) map[k].textContent = v; };
  };
  // coalesce many calls into one per animation frame
  ML.scheduler = function (fn) {
    let pending = false;
    return function () { if (pending) return; pending = true; requestAnimationFrame(() => { pending = false; fn(); }); };
  };
  ML.pct = (v) => (v * 100).toFixed(1) + '%';
  ML.accuracy = (pred, y) => { let c = 0; for (let i = 0; i < y.length; i++) if ((pred[i] >= 0.5 ? 1 : 0) === y[i]) c++; return y.length ? c / y.length : 0; };

  // build the standard model page layout
  ML.buildPage = function (cfg) {
    const m = ML.MODELS.find((x) => x.slug === cfg.slug);
    document.title = `${m.name} — ML Model Portal`;
    const app = document.getElementById('app');
    const li = (a) => a.map((x) => `<li>${x}</li>`).join('');
    app.innerHTML = `
    <section class="hero">
      <span class="tag">${m.type}</span>
      <h1><span class="gt">${m.name}</span><small>${m.th}</small></h1>
      <p class="lead">${cfg.lead}</p>
    </section>
    <section class="card">
      <h2><span class="num">01</span>ทำความเข้าใจโมเดล</h2>
      <div class="cols">
        <div>${cfg.intro.map((p) => `<p>${p}</p>`).join('')}
          <h3>หลักการทำงาน</h3><ul>${li(cfg.steps)}</ul></div>
        <div><h3 style="margin-top:0">สมการหลัก</h3><div class="formula">${cfg.formula}</div>
          <div class="proscons"><div class="pros"><b>ข้อดี</b><ul>${li(cfg.pros)}</ul></div><div class="cons"><b>ข้อจำกัด</b><ul>${li(cfg.cons)}</ul></div></div></div>
      </div>
      <div class="data-explorer">
        <div><h3 style="margin-top:0">เลือกประเภทข้อมูล</h3><div id="dataChips"></div><div class="note" id="dataNote"></div></div>
        <div class="preview"><canvas id="preview"></canvas></div>
      </div>
    </section>
    <section class="card">
      <h2><span class="num">02</span>ปรับจูนพารามิเตอร์</h2>
      <div class="lab-grid">
        <div class="controls" id="controls"><div class="ctrl-group"><div class="gtitle">ชุดข้อมูล</div><div id="labChips"></div></div></div>
        <div class="viz"><canvas id="plot"></canvas><div class="legend" id="legend"></div><div id="metricsHost"></div><div id="extra"></div></div>
      </div>
    </section>`;
    ML.renderTopbar(cfg.slug);
    const $ = (id) => document.getElementById(id);
    return { controls: $('controls'), plotCanvas: $('plot'), previewCanvas: $('preview'), legend: $('legend'), metricsHost: $('metricsHost'), extra: $('extra') };
  };
  ML.legend = function (host, items) {
    host.innerHTML = items.map(([cls, color, label]) => `<span><i class="${cls}" style="background:${color}"></i>${label}</span>`).join('');
  };
  ML.sub = function (host, title, aspect = 0.32, pad = { l: 44, r: 12, t: 10, b: 22 }) {
    const w = el('div', 'sub'); w.append(el('div', 'sub-title', title));
    const cv = el('canvas'); w.append(cv); host.append(w);
    return new Plot(cv, { aspect, pad, axes: true });
  };
  // shared scaffold for the 2D classification pages
  ML.classSetup = function (P, o) {
    const st = { type: o.type || 'moons', seed: 1, data: null, split: null };
    st.prev = new Plot(P.previewCanvas, { aspect: 0.78, domain: [-1.6, 1.6, -1.25, 1.25] });
    st.plot = new Plot(P.plotCanvas, { aspect: 0.72, domain: [-1.6, 1.6, -1.15, 1.15] });
    st.points = (plot, r = 4.4) => {
      const col = (c) => ML.rgb(c ? ML.C1 : ML.C0);
      plot.points(st.split.train.X, st.split.train.y, { r });
      plot.points(st.split.test.X, null, { r, hollow: true, colors: st.split.test.y.map(col) });
    };
    st.addDataGroup = () => {
      const g = ML.group(P.controls, 'ข้อมูล');
      st.sN = ML.slider(g, { label: 'จำนวนจุด', min: 40, max: 400, step: 10, value: o.n || 200 }, () => st.regen());
      st.sNoise = ML.slider(g, { label: 'สัญญาณรบกวน', min: 0, max: 0.5, step: 0.01, value: o.noise == null ? 0.12 : o.noise }, () => st.regen());
      const b = ML.el('div', 'btns'); g.append(b);
      ML.button(b, 'สุ่มข้อมูลใหม่', () => { st.seed++; st.regen(); }, true);
      return g;
    };
    st.drawPreview = () => { st.prev.clear(); st.prev.points(st.data.X, st.data.y, { r: 3.4 }); };
    st.regen = () => {
      st.data = ML.classData(st.type, st.sN.get(), st.sNoise.get(), st.seed);
      st.split = ML.split(st.data, 0.3, st.seed);
      st.drawPreview(); o.onChange();
    };
    st.acc = (f) => ({ train: ML.accuracy(st.split.train.X.map(f), st.split.train.y), test: ML.accuracy(st.split.test.X.map(f), st.split.test.y) });
    ML.legend(P.legend, [['', ML.rgb(ML.C0), 'คลาส A'], ['', ML.rgb(ML.C1), 'คลาส B'], ['', 'transparent;border:2px solid #cbd5e1', 'Test (จุดกลวง)']].concat(o.legend || []));
    ML.dataExplorer({ types: ML.CLASS_TYPES, value: st.type, notes: o.notes, onChange: (v) => { st.type = v; st.regen(); } });
    st.plot.onresize = () => { st.plot.resize(); st.prev.resize(); st.drawPreview(); (o.onResize || o.onChange)(); };
    return st;
  };

  // build the "data explorer" in section 1: chips + note + preview
  ML.dataExplorer = function (o) {
    const noteEl = document.getElementById('dataNote');
    const groups = [];
    const show = (v) => {
      groups.forEach((g) => g.querySelectorAll('.chip').forEach((b, i) => b.classList.toggle('on', o.types[i].value === v)));
      noteEl.innerHTML = o.notes[v] || ''; o.onChange(v);
    };
    for (const id of ['dataChips', 'labChips']) {
      const host = document.getElementById(id);
      if (host) groups.push(ML.chips(host, o.types, o.value, show));
    }
    noteEl.innerHTML = o.notes[o.value] || '';
  };
})();
