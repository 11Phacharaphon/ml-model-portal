/* Small, dependency-free ML implementations used by the model pages */
(function () {
  const A = (window.ALG = {});

  /* ---------- linear algebra ---------- */
  // solve M w = v (M square) with partial pivoting
  A.solve = function (M, v) {
    const n = v.length, a = M.map((r, i) => [...r, v[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      [a[c], a[p]] = [a[p], a[c]];
      const d = a[c][c] || 1e-12;
      for (let r = 0; r < n; r++) if (r !== c) { const f = a[r][c] / d; for (let k = c; k <= n; k++) a[r][k] -= f * a[c][k]; }
    }
    return a.map((r, i) => r[n] / (r[i] || 1e-12));
  };
  A.polyFeatures = (x, deg) => { const f = [1]; for (let k = 1; k <= deg; k++) f.push(Math.pow(x, k)); return f; };

  /* ---------- decision tree (binary classification, 2D) ---------- */
  function impurity(p, crit) {
    if (crit === 'entropy') { if (p <= 0 || p >= 1) return 0; return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)); }
    return 2 * p * (1 - p);
  }
  A.buildTree = function (X, y, o, idx, depth = 0, r = Math.random) {
    idx = idx || [...X.keys()];
    const n = idx.length; let pos = 0; for (const i of idx) pos += y[i];
    const p = n ? pos / n : 0.5, node = { p, n, depth };
    if (depth >= o.maxDepth || n < o.minSplit || pos === 0 || pos === n) return node;
    const parentImp = impurity(p, o.criterion);
    let best = null;
    let feats = [0, 1];
    if (o.maxFeatures === 1) feats = [r() < 0.5 ? 0 : 1];
    for (const f of feats) {
      const s = [...idx].sort((a, b) => X[a][f] - X[b][f]);
      let lp = 0;
      for (let k = 0; k < n - 1; k++) {
        lp += y[s[k]];
        const ln = k + 1, rn = n - ln;
        if (X[s[k]][f] === X[s[k + 1]][f] || ln < o.minLeaf || rn < o.minLeaf) continue;
        const imp = (ln / n) * impurity(lp / ln, o.criterion) + (rn / n) * impurity((pos - lp) / rn, o.criterion);
        const gain = parentImp - imp;
        if (!best || gain > best.gain) best = { gain, f, t: (X[s[k]][f] + X[s[k + 1]][f]) / 2 };
      }
    }
    if (!best || best.gain <= 1e-12) return node;
    const L = [], R = []; for (const i of idx) (X[i][best.f] <= best.t ? L : R).push(i);
    node.f = best.f; node.t = best.t; node.gain = best.gain;
    node.left = A.buildTree(X, y, o, L, depth + 1, r);
    node.right = A.buildTree(X, y, o, R, depth + 1, r);
    return node;
  };
  A.treePredict = function (node, x) { while (node.left) node = x[node.f] <= node.t ? node.left : node.right; return node.p; };
  A.treeStats = function (node) {
    if (!node.left) return { leaves: 1, depth: node.depth };
    const a = A.treeStats(node.left), b = A.treeStats(node.right);
    return { leaves: a.leaves + b.leaves, depth: Math.max(a.depth, b.depth) };
  };
  A.treeText = function (node, maxD = 4, pre = '') {
    const cls = (p) => (p >= 0.5 ? 'ส้ม' : 'น้ำเงิน');
    if (!node.left) return `${pre}➜ คลาส ${cls(node.p)}  (n=${node.n}, p=${node.p.toFixed(2)})\n`;
    if (node.depth >= maxD) return `${pre}… (n=${node.n})\n`;
    const nm = node.f ? 'x₂' : 'x₁';
    return `${pre}${nm} ≤ ${node.t.toFixed(2)} ?\n` + A.treeText(node.left, maxD, pre + '│ ใช่ ') + A.treeText(node.right, maxD, pre + '│ ไม่ ');
  };

  /* ---------- random forest ---------- */
  A.buildForest = function (X, y, o) {
    const r = ML.rng(o.seed || 1), trees = [], n = X.length, m = Math.max(2, Math.round(n * o.sampleRatio));
    for (let t = 0; t < o.nTrees; t++) {
      const idx = [];
      if (o.bootstrap) for (let i = 0; i < m; i++) idx.push(Math.floor(r() * n));
      else { const all = ML.shuffle([...X.keys()], r); idx.push(...all.slice(0, m)); }
      trees.push(A.buildTree(X, y, o, idx, 0, r));
    }
    return trees;
  };
  A.forestPredict = function (trees, x) { let s = 0; for (const t of trees) s += A.treePredict(t, x) >= 0.5 ? 1 : 0; return s / trees.length; };

  /* ---------- kNN ---------- */
  A.dist = {
    euclidean: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
    manhattan: (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]),
    chebyshev: (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])),
  };
  A.knnNeighbors = function (X, q, k, metric) {
    const d = A.dist[metric], best = [];
    for (let i = 0; i < X.length; i++) {
      const v = d(X[i], q);
      if (best.length < k || v < best[best.length - 1][0]) {
        let j = best.length; best.push([v, i]);
        while (j > 0 && best[j - 1][0] > v) { best[j] = best[j - 1]; j--; }
        best[j] = [v, i];
        if (best.length > k) best.pop();
      }
    }
    return best;
  };
  A.knnPredict = function (X, y, q, k, metric, weighted) {
    const nb = A.knnNeighbors(X, q, k, metric); let s = 0, w = 0;
    for (const [d, i] of nb) { const wi = weighted ? 1 / (d + 1e-6) : 1; s += wi * y[i]; w += wi; }
    return s / w;
  };

  /* ---------- SVM (simplified SMO) ---------- */
  A.kernel = function (o) {
    if (o.kernel === 'linear') return (a, b) => a[0] * b[0] + a[1] * b[1];
    if (o.kernel === 'poly') return (a, b) => Math.pow(o.gamma * (a[0] * b[0] + a[1] * b[1]) + 1, o.degree);
    return (a, b) => { const dx = a[0] - b[0], dy = a[1] - b[1]; return Math.exp(-o.gamma * (dx * dx + dy * dy)); };
  };
  A.svmTrain = function (X, y01, o) {
    const n = X.length, y = y01.map((v) => (v ? 1 : -1)), K = A.kernel(o), C = o.C, tol = 1e-3, r = ML.rng(7);
    const G = []; for (let i = 0; i < n; i++) { G.push(new Float64Array(n)); for (let j = 0; j < n; j++) G[i][j] = K(X[i], X[j]); }
    const al = new Float64Array(n); let b = 0;
    const f = (i) => { let s = b; for (let k = 0; k < n; k++) if (al[k]) s += al[k] * y[k] * G[k][i]; return s; };
    let passes = 0, iter = 0;
    while (passes < 8 && iter < 400) {
      let changed = 0; iter++;
      for (let i = 0; i < n; i++) {
        const Ei = f(i) - y[i];
        if ((y[i] * Ei < -tol && al[i] < C) || (y[i] * Ei > tol && al[i] > 0)) {
          let j = Math.floor(r() * (n - 1)); if (j >= i) j++;
          const Ej = f(j) - y[j], ai = al[i], aj = al[j];
          let L, H;
          if (y[i] !== y[j]) { L = Math.max(0, aj - ai); H = Math.min(C, C + aj - ai); }
          else { L = Math.max(0, ai + aj - C); H = Math.min(C, ai + aj); }
          if (H - L < 1e-12) continue;
          const eta = 2 * G[i][j] - G[i][i] - G[j][j];
          if (eta >= 0) continue;
          let nj = aj - (y[j] * (Ei - Ej)) / eta; nj = Math.min(H, Math.max(L, nj));
          if (Math.abs(nj - aj) < 1e-6) continue;
          const ni = ai + y[i] * y[j] * (aj - nj);
          const b1 = b - Ei - y[i] * (ni - ai) * G[i][i] - y[j] * (nj - aj) * G[i][j];
          const b2 = b - Ej - y[i] * (ni - ai) * G[i][j] - y[j] * (nj - aj) * G[j][j];
          al[i] = ni; al[j] = nj;
          b = ni > 0 && ni < C ? b1 : nj > 0 && nj < C ? b2 : (b1 + b2) / 2;
          changed++;
        }
      }
      passes = changed === 0 ? passes + 1 : 0;
    }
    const sv = []; for (let i = 0; i < n; i++) if (al[i] > 1e-6) sv.push({ x: X[i], a: al[i] * y[i], i, bound: al[i] >= C - 1e-6 });
    return { sv, b, K, decision(x) { let s = b; for (const v of sv) s += v.a * K(v.x, x); return s; } };
  };

  /* ---------- MLP ---------- */
  const ACT = {
    relu: { f: (x) => (x > 0 ? x : 0), d: (y) => (y > 0 ? 1 : 0) },
    tanh: { f: Math.tanh, d: (y) => 1 - y * y },
    sigmoid: { f: (x) => 1 / (1 + Math.exp(-x)), d: (y) => y * (1 - y) },
  };
  class MLP {
    constructor(sizes, act, seed = 1) {
      this.sizes = sizes; this.act = ACT[act]; this.actName = act;
      const r = ML.rng(seed); this.W = []; this.b = []; this.mW = []; this.vW = []; this.mb = []; this.vb = []; this.t = 0;
      for (let l = 1; l < sizes.length; l++) {
        const nin = sizes[l - 1], nout = sizes[l], sc = Math.sqrt((act === 'relu' ? 2 : 1) / nin);
        const W = [], z = [], z2 = [];
        for (let o = 0; o < nout; o++) { W.push(Array.from({ length: nin }, () => ML.randn(r) * sc)); z.push(new Array(nin).fill(0)); z2.push(new Array(nin).fill(0)); }
        this.W.push(W); this.b.push(new Array(nout).fill(0.01)); this.mW.push(z); this.vW.push(z2);
        this.mb.push(new Array(nout).fill(0)); this.vb.push(new Array(nout).fill(0));
      }
    }
    forward(x) {
      const acts = [x]; let a = x; const L = this.W.length;
      for (let l = 0; l < L; l++) {
        const W = this.W[l], b = this.b[l], out = new Array(W.length);
        for (let o = 0; o < W.length; o++) {
          let s = b[o]; const w = W[o]; for (let i = 0; i < a.length; i++) s += w[i] * a[i];
          out[o] = l === L - 1 ? 1 / (1 + Math.exp(-s)) : this.act.f(s);
        }
        acts.push(out); a = out;
      }
      return acts;
    }
    predict(x) { return this.forward(x)[this.W.length][0]; }
    trainBatch(Xb, yb, lr, l2, opt) {
      const L = this.W.length, gW = this.W.map((W) => W.map((r) => r.map(() => 0))), gb = this.b.map((b) => b.map(() => 0));
      let loss = 0;
      for (let s = 0; s < Xb.length; s++) {
        const acts = this.forward(Xb[s]), p = acts[L][0], t = yb[s];
        loss += -(t * Math.log(p + 1e-9) + (1 - t) * Math.log(1 - p + 1e-9));
        let delta = [p - t];
        for (let l = L - 1; l >= 0; l--) {
          const aPrev = acts[l], W = this.W[l];
          for (let o = 0; o < W.length; o++) { gb[l][o] += delta[o]; for (let i = 0; i < aPrev.length; i++) gW[l][o][i] += delta[o] * aPrev[i]; }
          if (l > 0) {
            const nd = new Array(aPrev.length).fill(0);
            for (let i = 0; i < aPrev.length; i++) { let s2 = 0; for (let o = 0; o < W.length; o++) s2 += W[o][i] * delta[o]; nd[i] = s2 * this.act.d(aPrev[i]); }
            delta = nd;
          }
        }
      }
      const m = Xb.length; this.t++;
      const b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, this.t), c2 = 1 - Math.pow(b2, this.t);
      for (let l = 0; l < L; l++) for (let o = 0; o < this.W[l].length; o++) {
        for (let i = 0; i < this.W[l][o].length; i++) {
          const g = gW[l][o][i] / m + l2 * this.W[l][o][i];
          if (opt === 'adam') {
            this.mW[l][o][i] = b1 * this.mW[l][o][i] + (1 - b1) * g; this.vW[l][o][i] = b2 * this.vW[l][o][i] + (1 - b2) * g * g;
            this.W[l][o][i] -= (lr * (this.mW[l][o][i] / c1)) / (Math.sqrt(this.vW[l][o][i] / c2) + 1e-8);
          } else this.W[l][o][i] -= lr * g;
        }
        const g = gb[l][o] / m;
        if (opt === 'adam') {
          this.mb[l][o] = b1 * this.mb[l][o] + (1 - b1) * g; this.vb[l][o] = b2 * this.vb[l][o] + (1 - b2) * g * g;
          this.b[l][o] -= (lr * (this.mb[l][o] / c1)) / (Math.sqrt(this.vb[l][o] / c2) + 1e-8);
        } else this.b[l][o] -= lr * g;
      }
      return loss / m;
    }
  }
  A.MLP = MLP;

  /* ---------- K-Means ---------- */
  A.kmeansInit = function (X, k, method, seed) {
    const r = ML.rng(seed), C = [];
    if (method === 'random') {
      for (let i = 0; i < k; i++) C.push([r() * 2.4 - 1.2, r() * 2.4 - 1.2]);
      return C;
    }
    C.push([...X[Math.floor(r() * X.length)]]);
    while (C.length < k) {
      const d = X.map((x) => Math.min(...C.map((c) => (x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2)));
      const tot = d.reduce((a, b) => a + b, 0); let u = r() * tot, i = 0;
      while (i < d.length - 1 && (u -= d[i]) > 0) i++;
      C.push([...X[i]]);
    }
    return C;
  };
  A.kmeansAssign = function (X, C) {
    return X.map((x) => { let b = 0, bd = Infinity; C.forEach((c, j) => { const d = (x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2; if (d < bd) { bd = d; b = j; } }); return b; });
  };
  A.kmeansUpdate = function (X, lab, C) {
    return C.map((c, j) => { let sx = 0, sy = 0, n = 0; X.forEach((x, i) => { if (lab[i] === j) { sx += x[0]; sy += x[1]; n++; } }); return n ? [sx / n, sy / n] : [...c]; });
  };
  A.inertia = function (X, lab, C) { let s = 0; X.forEach((x, i) => { const c = C[lab[i]]; s += (x[0] - c[0]) ** 2 + (x[1] - c[1]) ** 2; }); return s; };
  A.kmeansRun = function (X, k, method, seed, maxIter = 50) {
    let C = A.kmeansInit(X, k, method, seed), lab;
    for (let it = 0; it < maxIter; it++) { lab = A.kmeansAssign(X, C); const N = A.kmeansUpdate(X, lab, C); const mv = N.reduce((s, c, j) => s + Math.hypot(c[0] - C[j][0], c[1] - C[j][1]), 0); C = N; if (mv < 1e-6) break; }
    lab = A.kmeansAssign(X, C);
    return { C, lab, inertia: A.inertia(X, lab, C) };
  };
})();
