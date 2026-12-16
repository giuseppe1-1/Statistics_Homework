/* ---------- Exercise 1: GBM vs Ornstein–Uhlenbeck ---------- */
let seed1 = 2327983;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gaussRng(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function simulateGBM(S0, mu, sigma, T, m, N, rng) {
  const dt = T / m, sq = Math.sqrt(dt);
  const paths = [];
  for (let p = 0; p < N; p++) {
    let S = S0; const path = [S];
    for (let i = 0; i < m; i++) {
      const dW = sq * gaussRng(rng);
      S *= Math.exp((mu - 0.5 * sigma * sigma) * dt + sigma * dW);
      path.push(S);
    }
    paths.push(path);
  }
  return paths;
}
function simulateOU(X0, kappa, theta, sigma, T, m, N, rng) {
  const dt = T / m, sq = Math.sqrt(dt);
  const paths = [];
  for (let p = 0; p < N; p++) {
    let X = X0; const path = [X];
    for (let i = 0; i < m; i++) {
      const dW = sq * gaussRng(rng);
      X += theta * (kappa - X) * dt + sigma * dW;
      path.push(X);
    }
    paths.push(path);
  }
  return paths;
}

function statsAt(paths) {
  const m = paths[0].length;
  const meanArr = new Array(m).fill(0), sdArr = new Array(m).fill(0);
  for (let i = 0; i < m; i++) {
    let s = 0, s2 = 0;
    for (const p of paths) { s += p[i]; s2 += p[i] * p[i]; }
    const mu = s / paths.length;
    meanArr[i] = mu;
    sdArr[i] = Math.sqrt(Math.max(0, s2 / paths.length - mu * mu));
  }
  return { mean: meanArr, sd: sdArr };
}

/* small helper: draw a polyline on an axes object */
function polyline(A, xs, ys, color, width = 2, dash = '', opacity = 1) {
  const pts = [];
  for (let i = 0; i < xs.length; i++) pts.push(`${A.sx(xs[i])},${A.sy(ys[i])}`);
  A.g.appendChild(svgEl('polyline', {
    points: pts.join(' '), fill: 'none', stroke: color,
    'stroke-width': width, 'stroke-dasharray': dash, opacity
  }));
}
function legendItem(A, x, y, color, text, dash = '') {
  A.g.appendChild(svgEl('line', {
    x1: x, y1: y, x2: x + 18, y2: y, stroke: color,
    'stroke-width': 2, 'stroke-dasharray': dash
  }));
  const t = svgEl('text', { x: x + 22, y: y + 4, class: 'tx', 'font-size': 11 });
  t.textContent = text; A.g.appendChild(t);
}

function updateGBM() {
  const S0 = parseFloat(document.getElementById('gbmS0').value) || 100;
  const mu = parseFloat(document.getElementById('gbmMu').value) || 0.08;
  const sigma = Math.max(0.01, parseFloat(document.getElementById('gbmSig').value) || 0.25);
  const kappa = parseFloat(document.getElementById('ouK').value) || 100;
  const theta = Math.max(0.01, parseFloat(document.getElementById('ouTh').value) || 0.8);
  const T = Math.max(0.5, parseFloat(document.getElementById('tHor').value) || 5);
  const m = Math.min(2000, Math.max(20, parseInt(document.getElementById('nSteps').value) || 500));
  const N = Math.min(2000, Math.max(5, parseInt(document.getElementById('nPaths').value) || 200));
  const sdInp = parseInt(document.getElementById('seed1').value) || 1;
  seed1 = sdInp;

  const rng = mulberry32(seed1);
  const gbm = simulateGBM(S0, mu, sigma, T, m, N, rng);
  const ou = simulateOU(S0, kappa, theta, sigma, T, m, N, rng);
  const sg = statsAt(gbm), so = statsAt(ou);
  const ts = Array.from({ length: m + 1 }, (_, i) => T * i / m);

  /* ---------- 1. Paths ---------- */
  const svgP = document.getElementById('svgPaths');
  const allVals = [];
  for (const p of gbm.slice(0, 10)) allVals.push(...p);
  for (const p of ou.slice(0, 10)) allVals.push(...p);
  const ymin = Math.min(...allVals), ymax = Math.max(...allVals);
  const yr = [ymin - 0.05 * (ymax - ymin), ymax + 0.05 * (ymax - ymin)];
  const AP = axes(svgP, 420, 300, { l: 48, r: 12, t: 12, b: 34 }, [0, T], yr);
  for (const p of gbm.slice(0, 10)) polyline(AP, ts, p, '#4aa8ee', 1.2, '', 0.75);
  for (const p of ou.slice(0, 10)) polyline(AP, ts, p, '#ffa94d', 1.2, '', 0.75);
  legendItem(AP, AP.x0 + 8, AP.y1 + 10, '#4aa8ee', 'GBM');
  legendItem(AP, AP.x0 + 90, AP.y1 + 10, '#ffa94d', 'OU');

  /* ---------- 2. Moments ---------- */
  const gTheo = ts.map(t => S0 * Math.exp(mu * t));
  const gSd = ts.map(t => S0 * Math.exp(mu * t) * Math.sqrt(Math.max(0, Math.exp(sigma * sigma * t) - 1)));
  const oTheo = ts.map(t => kappa + (S0 - kappa) * Math.exp(-theta * t));
  const oSd = ts.map(t => sigma * Math.sqrt(Math.max(0, (1 - Math.exp(-2 * theta * t)) / (2 * theta))));

  const svgM = document.getElementById('svgMoments');
  const allM = [...sg.mean, ...so.mean, ...gTheo, ...oTheo,
                ...sg.mean.map((v, i) => v + sg.sd[i]),
                ...sg.mean.map((v, i) => v - sg.sd[i]),
                ...so.mean.map((v, i) => v + so.sd[i]),
                ...so.mean.map((v, i) => v - so.sd[i])];
  const mmin = Math.min(...allM), mmax = Math.max(...allM);
  const AM = axes(svgM, 420, 300, { l: 48, r: 12, t: 12, b: 34 }, [0, T],
    [mmin - 0.05 * (mmax - mmin), mmax + 0.05 * (mmax - mmin)]);

  // ±1σ bands (filled)
  function band(meanArr, sdArr, color) {
    const top = meanArr.map((v, i) => `${AM.sx(ts[i])},${AM.sy(v + sdArr[i])}`).join(' ');
    const bot = meanArr.map((v, i) => `${AM.sx(ts[i])},${AM.sy(v - sdArr[i])}`).reverse().join(' ');
    AM.g.appendChild(svgEl('polygon', { points: top + ' ' + bot, fill: color, opacity: 0.13 }));
  }
  band(sg.mean, sg.sd, '#4aa8ee');
  band(so.mean, so.sd, '#ffa94d');
  polyline(AM, ts, sg.mean, '#4aa8ee', 2);
  polyline(AM, ts, so.mean, '#ffa94d', 2);
  polyline(AM, ts, gTheo, '#1b6fc4', 1.8, '6 4');
  polyline(AM, ts, oTheo, '#d97a1f', 1.8, '6 4');
  legendItem(AM, AM.x0 + 8, AM.y1 + 10, '#4aa8ee', 'GBM emp');
  legendItem(AM, AM.x0 + 95, AM.y1 + 10, '#1b6fc4', 'GBM th', '6 4');
  legendItem(AM, AM.x0 + 190, AM.y1 + 10, '#ffa94d', 'OU emp');
  legendItem(AM, AM.x0 + 270, AM.y1 + 10, '#d97a1f', 'OU th', '6 4');

  /* ---------- 3. Terminal histograms vs theoretical densities ---------- */
  const gEnd = gbm.map(p => p[p.length - 1]);
  const oEnd = ou.map(p => p[p.length - 1]);

  // GBM lognormal
  const svgG = document.getElementById('svgHistGbm');
  const gMax = Math.max(...gEnd) * 1.1;
  const AG = histogram(svgG, gEnd, 40, [0, gMax], [0, 1], '#4aa8ee', true);
  curve(AG, x => x <= 0 ? 0 : (1 / (x * sigma * Math.sqrt(2 * Math.PI * T))) *
    Math.exp(-Math.pow(Math.log(x / S0) - (mu - 0.5 * sigma * sigma) * T, 2) / (2 * sigma * sigma * T)),
    [0.001, gMax], '#e8590c');
  AG.g.appendChild(svgEl('text', { x: AG.x0 + 8, y: AG.y1 + 12, class: 'tx', 'font-size': 11 }))
    .textContent = 'S_T ~ Lognormal';

  // OU normal
  const oMeanT = kappa + (S0 - kappa) * Math.exp(-theta * T);
  const oVarT = sigma * sigma * (1 - Math.exp(-2 * theta * T)) / (2 * theta);
  const svgO = document.getElementById('svgHistOu');
  const oMin = Math.min(...oEnd), oMax = Math.max(...oEnd);
  const padO = 0.1 * (oMax - oMin);
  const AO = histogram(svgO, oEnd, 40, [oMin - padO, oMax + padO], [0, 1], '#ffa94d', true);
  curve(AO, x => Math.exp(-Math.pow(x - oMeanT, 2) / (2 * oVarT)) / Math.sqrt(2 * Math.PI * oVarT),
    [oMin - padO, oMax + padO], '#e8590c');
  AO.g.appendChild(svgEl('text', { x: AO.x0 + 8, y: AO.y1 + 12, class: 'tx', 'font-size': 11 }))
    .textContent = 'X_T ~ Normal';

  /* ---------- 4. KPIs ---------- */
  const eg = mean(gEnd), vg = variance(gEnd);
  const eo = mean(oEnd), vo = variance(oEnd);
  const theoEg = S0 * Math.exp(mu * T);
  const theoVg = S0 * S0 * Math.exp(2 * mu * T) * (Math.exp(sigma * sigma * T) - 1);
  document.getElementById('gbmKpis').innerHTML = `
    <div class="kpi"><div class="k">GBM E[S_T] emp</div><div class="v">${eg.toFixed(3)}</div></div>
    <div class="kpi good"><div class="k">GBM E[S_T] theory</div><div class="v">${theoEg.toFixed(3)}</div></div>
    <div class="kpi"><div class="k">GBM Var(S_T) emp</div><div class="v">${vg.toFixed(2)}</div></div>
    <div class="kpi good"><div class="k">GBM Var(S_T) theory</div><div class="v">${theoVg.toFixed(2)}</div></div>
    <div class="kpi"><div class="k">OU E[X_T] emp</div><div class="v">${eo.toFixed(3)}</div></div>
    <div class="kpi good"><div class="k">OU E[X_T] theory</div><div class="v">${oMeanT.toFixed(3)}</div></div>
    <div class="kpi"><div class="k">OU Var(X_T) emp</div><div class="v">${vo.toFixed(2)}</div></div>
    <div class="kpi good"><div class="k">OU Var(X_T) theory</div><div class="v">${oVarT.toFixed(2)}</div></div>`;

  /* ---------- 5. Table ---------- */
  document.getElementById('gbmTab').innerHTML = `
    <tr><th>Quantity</th><th>Empirical</th><th>Theoretical</th></tr>
    <tr><td>GBM E[S_T]</td><td class="n">${eg.toFixed(4)}</td><td class="n">${theoEg.toFixed(4)}</td></tr>
    <tr><td>GBM Var(S_T)</td><td class="n">${vg.toFixed(4)}</td><td class="n">${theoVg.toFixed(4)}</td></tr>
    <tr><td>OU E[X_T]</td><td class="n">${eo.toFixed(4)}</td><td class="n">${oMeanT.toFixed(4)}</td></tr>
    <tr><td>OU Var(X_T)</td><td class="n">${vo.toFixed(4)}</td><td class="n">${oVarT.toFixed(4)}</td></tr>
  `;
  document.getElementById('gbmNote').textContent =
    `N = ${N} paths, m = ${m} steps, T = ${T}, seed = ${seed1}. GBM has support (0,∞) and no stationary law; OU is mean-reverting and converges to N(κ, σ²/(2θ)).`;
}

document.addEventListener('DOMContentLoaded', updateGBM);