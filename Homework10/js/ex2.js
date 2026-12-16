/* ---------- Exercise 2: Poisson limit of the Multinomial ---------- */
function comb(n, k) {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let r = 1;
  for (let i = 1; i <= k; i++) r = r * (n - k + i) / i;
  return r;
}
function binomPmf2(n, k, p) {
  if (k < 0 || k > n) return 0;
  return comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}
function poissonPmf2(k, lam) {
  if (k < 0) return 0;
  let f = 1; for (let i = 2; i <= k; i++) f *= i;
  return Math.exp(-lam) * Math.pow(lam, k) / f;
}

function updateLimit() {
  const lam = Math.max(0.05, parseFloat(document.getElementById('lam2').value) || 1.5);
  const k = Math.max(0, Math.round(parseFloat(document.getElementById('kCell').value) || 1));
  const nMax = Math.max(10, Math.round(parseFloat(document.getElementById('nMax').value) || 10000));

  const ns = [];
  for (let n = 10; n <= nMax; n = Math.round(n * 2.2) + 1) ns.push(n);
  if (ns[ns.length - 1] !== nMax) ns.push(nMax);

  const pLim = poissonPmf2(k, lam);
  const probs = ns.map(n => binomPmf2(n, k, lam / n));
  const tv = ns.map(n => {
    const K = Math.max(30, Math.ceil(lam + 8 * Math.sqrt(lam) + 10));
    let s = 0;
    for (let j = 0; j <= K; j++) s += Math.abs(binomPmf2(n, j, lam / n) - poissonPmf2(j, lam));
    return 0.5 * s;
  });

  /* ---------- 1. Probabilities vs n (bars + Poisson line) ---------- */
  const svgC = document.getElementById('svgConv');
  const pmax = Math.max(pLim, ...probs) * 1.15;
  const AC = axes(svgC, 420, 300, { l: 44, r: 12, t: 12, b: 34 },
    [Math.log10(ns[0]), Math.log10(ns[ns.length - 1])], [0, pmax]);
  // bars positioned on log-x
  const bw = (AC.x1 - AC.x0) / ns.length;
  for (let i = 0; i < ns.length; i++) {
    const xpix = AC.sx(Math.log10(ns[i]));
    AC.g.appendChild(svgEl('rect', {
      x: xpix - bw * 0.4, y: AC.sy(probs[i]),
      width: bw * 0.8, height: AC.sy(0) - AC.sy(probs[i]),
      fill: '#4aa8ee', opacity: 0.75
    }));
  }
  // Poisson line (horizontal)
  AC.g.appendChild(svgEl('line', {
    x1: AC.x0, y1: AC.sy(pLim), x2: AC.x1, y2: AC.sy(pLim),
    stroke: '#e8590c', 'stroke-width': 2, 'stroke-dasharray': '6 4'
  }));
  AC.g.appendChild(svgEl('text', { x: AC.x0 + 8, y: AC.y1 + 12, class: 'tx', 'font-size': 11 }))
    .textContent = 'blue: Bin(n, λ/n) at k   orange: Poisson(λ)';

  /* ---------- 2. TV distance log-log ---------- */
  const svgT = document.getElementById('svgTv');
  const tvMin = Math.min(...tv.filter(v => v > 0)) * 0.5;
  const tvMax = Math.max(...tv) * 2;
  const AT = axes(svgT, 420, 300, { l: 50, r: 12, t: 12, b: 34 },
    [Math.log10(ns[0]), Math.log10(ns[ns.length - 1])],
    [Math.log10(tvMin), Math.log10(tvMax)]);
  const pts = ns.map((n, i) => `${AT.sx(Math.log10(n))},${AT.sy(Math.log10(Math.max(tv[i], tvMin)))}`);
  AT.g.appendChild(svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: '#4aa8ee', 'stroke-width': 2 }));
  ns.forEach((n, i) => {
    AT.g.appendChild(svgEl('circle', {
      cx: AT.sx(Math.log10(n)), cy: AT.sy(Math.log10(Math.max(tv[i], tvMin))),
      r: 3, fill: '#4aa8ee'
    }));
  });
  AT.g.appendChild(svgEl('text', { x: AT.x0 + 8, y: AT.y1 + 12, class: 'tx', 'font-size': 11 }))
    .textContent = 'TV distance (log–log), slope ≈ −1';

  /* ---------- 3. KPIs ---------- */
  const last = probs[probs.length - 1];
  document.getElementById('limKpis').innerHTML = `
    <div class="kpi"><div class="k">Poisson(λ) at k</div><div class="v">${pLim.toFixed(6)}</div></div>
    <div class="kpi"><div class="k">Bin(n_max, λ/n) at k</div><div class="v">${last.toFixed(6)}</div></div>
    <div class="kpi good"><div class="k">|error| at n_max</div><div class="v">${Math.abs(last - pLim).toExponential(2)}</div></div>
    <div class="kpi"><div class="k">TV at n_max</div><div class="v">${tv[tv.length - 1].toExponential(2)}</div></div>`;

  /* ---------- 4. Table ---------- */
  let rows = '';
  for (let i = 0; i < ns.length; i++) {
    rows += `<tr><td class="n">${ns[i]}</td><td class="n">${probs[i].toFixed(8)}</td>
             <td class="n">${pLim.toFixed(8)}</td><td class="n">${Math.abs(probs[i] - pLim).toExponential(3)}</td>
             <td class="n">${tv[i].toExponential(3)}</td></tr>`;
  }
  document.getElementById('limTab').innerHTML = `
    <tr><th>n</th><th>Bin(n, λ/n) at k</th><th>Poisson(λ) at k</th><th>|error|</th><th>TV distance</th></tr>
    ${rows}`;
  document.getElementById('limNote').textContent =
    `λ = ${lam}, k = ${k}. As n grows, Bin(n, λ/n) → Poisson(λ); the TV distance decays like O(1/n).`;
}

document.addEventListener('DOMContentLoaded', updateLimit);