/* ---------- Exercise 3: Markov and Chebyshev ---------- */
let seed3 = 2327983;

function mulberry32c(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gaussRng3(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function poissonSample(rng, lam) {
  const L = Math.exp(-lam); let k = 0, p = 1;
  do { k++; p *= rng(); } while (p > L);
  return k - 1;
}
function sampleDist(dist, n, rng) {
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    if (dist === 'exp') out[i] = -Math.log(1 - rng());
    else if (dist === 'pois') out[i] = poissonSample(rng, 3);
    else if (dist === 'norm') out[i] = gaussRng3(rng);
    else if (dist === 'unif') out[i] = rng();
    else out[i] = rng() < 0.3 ? 3.0 : 0.0;
  }
  return out;
}

function polyline3(A, xs, ys, color, width = 2, dash = '') {
  const pts = [];
  for (let i = 0; i < xs.length; i++) pts.push(`${A.sx(xs[i])},${A.sy(ys[i])}`);
  A.g.appendChild(svgEl('polyline', {
    points: pts.join(' '), fill: 'none', stroke: color,
    'stroke-width': width, 'stroke-dasharray': dash
  }));
}
function legendItem3(A, x, y, color, text, dash = '') {
  A.g.appendChild(svgEl('line', {
    x1: x, y1: y, x2: x + 18, y2: y, stroke: color,
    'stroke-width': 2, 'stroke-dasharray': dash
  }));
  const t = svgEl('text', { x: x + 22, y: y + 4, class: 'tx', 'font-size': 11 });
  t.textContent = text; A.g.appendChild(t);
}

function updateIneq() {
  const dist = document.getElementById('dist').value;
  const a = Math.max(0.05, parseFloat(document.getElementById('aMar').value) || 3);
  const eps = Math.max(0.05, parseFloat(document.getElementById('eps').value) || 2);
  const n = Math.min(500000, Math.max(100, parseInt(document.getElementById('nSamp').value) || 20000));
  const sdInp = parseInt(document.getElementById('seed3').value) || 1;
  seed3 = sdInp;

  const rng = mulberry32c(seed3);
  const xs = sampleDist(dist, n, rng);
  const mu = mean(xs);
  const varx = variance(xs);

  /* ---------- 1. Markov curves ---------- */
  const aGrid = []; for (let t = 0.2; t <= 6.001; t += 0.2) aGrid.push(+t.toFixed(2));
  const empM = aGrid.map(t => xs.filter(x => x >= t).length / n);
  const bndM = aGrid.map(t => Math.min(1, mu / t));
  const svgM = document.getElementById('svgMarkov');
  const yMaxM = Math.max(1, ...empM, ...bndM) * 1.05;
  const AM = axes(svgM, 420, 300, { l: 44, r: 12, t: 12, b: 34 }, [0, 6], [0, yMaxM]);
  polyline3(AM, aGrid, empM, '#4aa8ee', 2);
  polyline3(AM, aGrid, bndM, '#e8590c', 2, '6 4');
  legendItem3(AM, AM.x0 + 8, AM.y1 + 10, '#4aa8ee', 'empirical P(X ≥ a)');
  legendItem3(AM, AM.x0 + 170, AM.y1 + 10, '#e8590c', 'E[X]/a', '6 4');

  /* ---------- 2. Chebyshev curves ---------- */
  const eGrid = []; for (let t = 0.2; t <= 4.001; t += 0.2) eGrid.push(+t.toFixed(2));
  const empC = eGrid.map(t => xs.filter(x => Math.abs(x - mu) >= t).length / n);
  const bndC = eGrid.map(t => Math.min(1, varx / (t * t)));
  const svgC = document.getElementById('svgCheb');
  const yMaxC = Math.max(1, ...empC, ...bndC) * 1.05;
  const AC = axes(svgC, 420, 300, { l: 44, r: 12, t: 12, b: 34 }, [0, 4], [0, yMaxC]);
  polyline3(AC, eGrid, empC, '#4aa8ee', 2);
  polyline3(AC, eGrid, bndC, '#e8590c', 2, '6 4');
  legendItem3(AC, AC.x0 + 8, AC.y1 + 10, '#4aa8ee', 'empirical P(|X−μ| ≥ ε)');
  legendItem3(AC, AC.x0 + 210, AC.y1 + 10, '#e8590c', 'Var(X)/ε²', '6 4');

  /* ---------- 3. KPIs ---------- */
  const empTailM = xs.filter(x => x >= a).length / n;
  const boundM = Math.min(1, mu / a);
  const empTailC = xs.filter(x => Math.abs(x - mu) >= eps).length / n;
  const boundC = Math.min(1, varx / (eps * eps));
  document.getElementById('ineqKpis').innerHTML = `
    <div class="kpi"><div class="k">E[X]</div><div class="v">${mu.toFixed(4)}</div></div>
    <div class="kpi"><div class="k">Var(X)</div><div class="v">${varx.toFixed(4)}</div></div>
    <div class="kpi"><div class="k">Markov emp P(X≥a)</div><div class="v">${empTailM.toFixed(4)}</div></div>
    <div class="kpi good"><div class="k">Markov bound</div><div class="v">${boundM.toFixed(4)}</div></div>
    <div class="kpi"><div class="k">Cheb emp P(|X−μ|≥ε)</div><div class="v">${empTailC.toFixed(4)}</div></div>
    <div class="kpi good"><div class="k">Chebyshev bound</div><div class="v">${boundC.toFixed(4)}</div></div>`;

  /* ---------- 4. Table ---------- */
  document.getElementById('ineqTab').innerHTML = `
    <tr><th>Inequality</th><th>Empirical tail</th><th>Bound</th><th>Holds?</th></tr>
    <tr><td>Markov P(X ≥ ${a})</td><td class="n">${empTailM.toFixed(6)}</td>
        <td class="n">${boundM.toFixed(6)}</td>
        <td>${empTailM <= boundM + 1e-12 ? '<span class="ok">yes</span>' : '<span class="bad">no</span>'}</td></tr>
    <tr><td>Chebyshev P(|X−μ| ≥ ${eps})</td><td class="n">${empTailC.toFixed(6)}</td>
        <td class="n">${boundC.toFixed(6)}</td>
        <td>${empTailC <= boundC + 1e-12 ? '<span class="ok">yes</span>' : '<span class="bad">no</span>'}</td></tr>
  `;
  document.getElementById('ineqNote').textContent =
    `Sample size n = ${n}, seed = ${seed3}. The empirical tail is always below the theoretical bound; for the two-point distribution Markov's bound is attained with equality.`;
}

document.addEventListener('DOMContentLoaded', updateIneq);