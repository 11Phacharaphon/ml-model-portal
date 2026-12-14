/* Shared lab for RNN / LSTM time-series forecasting (TensorFlow.js) */
(function () {
  ML.seqLab = function (P, cell, NOTES) {
    const LEN = 300, SPLIT = 210, HORIZON = LEN - SPLIT;
    let type = 'sine', series, model = null, epoch = 0, losses = [], running = false, token = 0;
    let oneStep = [], free = [], busy = false, stale = [];

    const prev = new ML.Plot(P.previewCanvas, { aspect: 0.62, domain: [0, LEN, -1.3, 1.3], pad: { l: 6, r: 6, t: 8, b: 8 } });
    const plot = new ML.Plot(P.plotCanvas, { aspect: 0.46, domain: [0, LEN, -1.35, 1.35], axes: true, pad: { l: 40, r: 12, t: 12, b: 24 } });

    const C = P.controls;
    const ga = ML.group(C, 'สถาปัตยกรรม');
    const sU = ML.slider(ga, { label: 'hidden units', min: 2, max: 64, value: 16 }, () => reset());
    const sLy = ML.slider(ga, { label: 'จำนวนชั้น ' + (cell === 'lstm' ? 'LSTM' : 'RNN'), min: 1, max: 3, value: 1 }, () => reset());
    const sW = ML.slider(ga, { label: 'sequence length (window)', min: 3, max: 40, value: 12 }, () => reset());
    const gt = ML.group(C, 'การฝึก');
    const sLr = ML.slider(gt, { label: 'learning rate', min: -3.5, max: -1, step: 0.1, value: 0.01, log: true }, () => reset());
    const sB = ML.select(gt, { label: 'batch size', options: [['8', '8'], ['16', '16'], ['32', '32'], ['64', '64']], value: '32' });
    const sE = ML.slider(gt, { label: 'epochs สูงสุด', min: 10, max: 300, step: 10, value: 80 });
    const bt = ML.el('div', 'btns'); gt.append(bt);
    const bTrain = ML.button(bt, 'เริ่มฝึก', () => (running ? stop() : train()));
    ML.button(bt, 'รีเซ็ต', () => reset(), true);

    ML.legend(P.legend, [['ln', 'rgba(255,255,255,.45)', 'ข้อมูลจริง'], ['ln', '#8b9cff', 'ทำนายทีละขั้น (one-step)'], ['ln', ML.rgb(ML.C1), 'พยากรณ์ต่อเนื่อง (free-run)'], ['sq', 'rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2)', 'ช่วง Test']]);
    const setM = ML.metrics(P.metricsHost, [['ep', 'Epoch'], ['tr', 'Train MSE'], ['te', 'Test MSE (one-step)'], ['fr', 'Forecast MSE (free-run)'], ['pa', 'จำนวนพารามิเตอร์']]);
    const lossPlot = ML.sub(P.extra, 'Training loss (MSE)');

    const windows = (w) => {
      const X = [], Y = [], T = [];
      for (let t = w; t < LEN; t++) { X.push(series.slice(t - w, t)); Y.push(series[t]); T.push(t); }
      return { X, Y, T };
    };

    function build() {
      if (model) { if (busy) stale.push(model); else model.dispose(); }
      const w = sW.get(), L = sLy.get(), u = sU.get();
      model = tf.sequential();
      for (let l = 0; l < L; l++) {
        const cfg = { units: u, returnSequences: l < L - 1 };
        if (l === 0) cfg.inputShape = [w, 1];
        model.add(cell === 'lstm' ? tf.layers.lstm(cfg) : tf.layers.simpleRNN(cfg));
      }
      model.add(tf.layers.dense({ units: 1 }));
      model.compile({ optimizer: tf.train.adam(sLr.get()), loss: 'meanSquaredError' });
      setM('pa', model.countParams().toLocaleString());
    }

    async function evaluate() {
      const w = sW.get(), d = windows(w);
      const pred = tf.tidy(() => model.predict(tf.tensor3d(d.X.map((r) => r.map((v) => [v])))).dataSync());
      oneStep = new Array(LEN).fill(null);
      let se = 0, n = 0, seT = 0, nT = 0;
      d.T.forEach((t, i) => { oneStep[t] = pred[i]; const e = (pred[i] - series[t]) ** 2; if (t < SPLIT) { se += e; n++; } else { seT += e; nT++; } });
      // free-run forecast from the end of the training region
      const buf = series.slice(SPLIT - w, SPLIT); free = new Array(LEN).fill(null); free[SPLIT - 1] = series[SPLIT - 1];
      let seF = 0;
      for (let k = 0; k < HORIZON; k++) {
        const v = tf.tidy(() => model.predict(tf.tensor3d([buf.map((x) => [x])])).dataSync()[0]);
        free[SPLIT + k] = v; seF += (v - series[SPLIT + k]) ** 2; buf.shift(); buf.push(v);
        if (k % 30 === 29) await tf.nextFrame();
      }
      const F = (v) => (v < 1e-3 ? v.toExponential(2) : v.toFixed(4));
      setM('tr', F(se / n)); setM('te', F(seT / nT)); setM('fr', F(seF / HORIZON));
    }

    function draw() {
      const p = plot; p.clear();
      const c = p.ctx;
      c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(p.sx(SPLIT), p.pad.t, p.sx(LEN) - p.sx(SPLIT), p.ih);
      c.save(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(p.sx(SPLIT), p.pad.t); c.lineTo(p.sx(SPLIT), p.H - p.pad.b); c.stroke(); c.restore();
      c.fillStyle = '#69728a'; c.font = '11px system-ui'; c.fillText('TRAIN', p.pad.l + 8, p.pad.t + 14); c.fillText('TEST', p.sx(SPLIT) + 8, p.pad.t + 14);
      const xs = series.map((_, i) => i);
      p.clip(() => {
        p.line(xs, series, { color: 'rgba(255,255,255,.45)', width: 1.5 });
        if (oneStep.length) p.line(xs, oneStep, { color: '#8b9cff', width: 2 });
        if (free.length) p.line(xs, free, { color: ML.rgb(ML.C1), width: 2.2, dash: [6, 4] });
      });
      ML.lineChart(lossPlot, [{ data: losses, color: '#8b9cff' }], { logY: true, label: 'log₁₀(MSE)' });
      setM('ep', epoch);
    }

    async function train() {
      if (typeof tf === 'undefined' || busy) return;
      if (!model) build();
      running = true; bTrain.textContent = 'หยุด';
      const my = ++token, w = sW.get(), d = windows(w);
      const idx = d.T.map((t, i) => (t < SPLIT ? i : -1)).filter((i) => i >= 0);
      const xs = tf.tensor3d(idx.map((i) => d.X[i].map((v) => [v]))), ys = tf.tensor2d(idx.map((i) => [d.Y[i]]));
      busy = true;
      try {
        while (running && my === token && epoch < sE.get()) {
          const h = await model.fit(xs, ys, { epochs: 1, batchSize: +sB.get(), shuffle: true, verbose: 0 });
          if (my !== token) break;
          epoch++; losses.push(h.history.loss[0]);
          if (epoch % 2 === 0 || epoch === 1) { await evaluate(); if (my !== token) break; }
          draw();
          await tf.nextFrame();
        }
        if (my === token) { await evaluate(); draw(); }
      } catch (e) { console.warn(e); } finally { xs.dispose(); ys.dispose(); busy = false; stale.forEach((m) => m.dispose()); stale = []; }
      if (my === token) stop();
    }
    function stop() { running = false; bTrain.textContent = 'เริ่มฝึก'; }
    function reset() {
      token++; stop(); epoch = 0; losses = []; oneStep = []; free = [];
      ['tr', 'te', 'fr'].forEach((k) => setM(k, '–'));
      if (typeof tf !== 'undefined') build(); else setM('pa', 'โหลด TF.js ไม่สำเร็จ');
      draw();
    }
    function regen() {
      series = ML.seriesData(type, LEN, 1);
      prev.clear(); prev.line(series.map((_, i) => i), series, { color: '#8b9cff', width: 1.8 });
      reset();
    }
    ML.dataExplorer({ types: ML.SERIES_TYPES, value: type, notes: NOTES, onChange: (v) => { type = v; regen(); } });
    plot.onresize = () => { plot.resize(); prev.resize(); lossPlot.resize(); prev.clear(); prev.line(series.map((_, i) => i), series, { color: '#8b9cff', width: 1.8 }); draw(); };
    regen();
  };
})();
