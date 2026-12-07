const pDatasets = {
  'quad': { desc: 'Quadratic data (parabola fits, r² < R²)', xs: [-3,-2,-1,0,1,2,3], ys: [8.1,3.9,1.8,0.9,1.7,4.2,8.9] },
  'linear': { desc: 'Linear data (c ≈ 0, R² ≈ r²)', xs: [-3,-2,-1,0,1,2,3], ys: [-2.9,-1.8,-0.9,0.1,0.9,1.8,2.9] },
  'anscombe': { desc: 'Anscombe I (linear, R² = r²)', xs: [10,8,13,9,11,14,6,4,12,7,5], ys: [8.04,6.95,7.58,8.81,8.33,9.96,7.24,4.26,10.84,4.82,5.68] }
};
let pCurrent = 'quad';

function pdsChanged() {
  const v = document.getElementById('pds').value;
  pCurrent = v;
  document.getElementById('pcustBox').classList.toggle('hidden', v !== 'custom');
  updateParabola();
}

function getParabolaData() {
  if (pCurrent === 'custom') {
    const txt = document.getElementById('pcustTxt').value;
    const xs = [], ys = [];
    for (const line of txt.split('\n')) {
      const p = line.replace(/[;\t]/g, ',').split(',');
      if (p.length >= 2) {
        const x = parseFloat(p[0]), y = parseFloat(p[1]);
        if (isFinite(x) && isFinite(y)) { xs.push(x); ys.push(y); }
      }
    }
    return { xs, ys, desc: 'Custom data' };
  }
  return pDatasets[pCurrent];
}

function parabolaFit(xs, ys) {
  const n = xs.length;
  const s = (k) => xs.reduce((a, x) => a + x ** k, 0);
  const sy = (k) => xs.reduce((a, x, i) => a + ys[i] * x ** k, 0);
  const A = [[n, s(1), s(2)], [s(1), s(2), s(3)], [s(2), s(3), s(4)]];
  const b = [ys.reduce((a, y) => a + y, 0), sy(1), sy(2)];
  const [a, bb, c] = solve3(A, b);
  const ybar = mean(ys);
  let sse = 0;
  for (let i = 0; i < n; i++) sse += (ys[i] - (a + bb * xs[i] + c * xs[i] ** 2)) ** 2;
  const sst = ys.reduce((s, y) => s + (y - ybar) ** 2, 0);
  const r2 = 1 - sse / sst;
  const mx = mean(xs), my = ybar;
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const rlin = sxy / Math.sqrt(sxx * sst);
  return { a, b: bb, c, R2: r2, r2lin: rlin * rlin, sse, sst, ybar, mx, my, sxx, sxy };
}

function updateParabola() {
  const D = getParabolaData();
  if (!D || D.xs.length < 3) {
    document.getElementById('parKpis').innerHTML = '<div class="kpi bad"><div class="k">Too few points</div><div class="v">≥3 needed</div></div>';
    return;
  }
  const F = parabolaFit(D.xs, D.ys);
  document.getElementById('pdsDesc').innerHTML = `<b>Dataset:</b> ${D.desc} (n = ${D.xs.length})`;

  const eq = F.c >= 0 ? '+' : '−';
  document.getElementById('parKpis').innerHTML = `
    <div class="kpi"><div class="k">Parabola coefficients</div><div class="v" style="font-size:1rem">y = ${F.a.toFixed(3)} + ${F.b.toFixed(3)}x ${eq} ${Math.abs(F.c).toFixed(3)}x²</div></div>
    <div class="kpi good"><div class="k">R² (parabola)</div><div class="v">${F.R2.toFixed(4)}</div></div>
    <div class="kpi"><div class="k">r² (linear)</div><div class="v">${F.r2lin.toFixed(4)}</div></div>
    <div class="kpi"><div class="k">R² − r²</div><div class="v">${(F.R2 - F.r2lin).toFixed(4)}</div></div>
  `;

  const xr = [Math.min(...D.xs) - 0.5, Math.max(...D.xs) + 0.5];
  const ymin = Math.min(...D.ys), ymax = Math.max(...D.ys);
  const yr = [ymin - 0.5, ymax + 0.5];
  const svg = document.getElementById('svgPar');
  const A = axes(svg, 420, 300, { l: 44, r: 12, t: 12, b: 34 }, xr, yr);
  scatter(A, D.xs.map((x, i) => [x, D.ys[i]]), '#4aa8ee', 4);
  const pts = [];
  for (let i = 0; i <= 200; i++) {
    const x = xr[0] + (xr[1] - xr[0]) * i / 200;
    pts.push(`${A.sx(x)},${A.sy(F.a + F.b * x + F.c * x * x)}`);
  }
  A.g.appendChild(svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: '#2c7be5', 'stroke-width': 2.4 }));
  const linPts = [];
  for (let i = 0; i <= 200; i++) {
    const x = xr[0] + (xr[1] - xr[0]) * i / 200;
    const yhat = F.my + (F.sxy / F.sxx) * (x - F.mx);
    linPts.push(`${A.sx(x)},${A.sy(yhat)}`);
  }
  A.g.appendChild(svgEl('polyline', { points: linPts.join(' '), fill: 'none', stroke: '#ffa94d', 'stroke-width': 2, 'stroke-dasharray': '6 4' }));

  const svgR = document.getElementById('svgParRes');
  const yrRes = [-Math.abs(ymax - ymin) - 0.1, Math.abs(ymax - ymin) + 0.1];
  const AR = axes(svgR, 420, 300, { l: 44, r: 12, t: 12, b: 34 }, xr, yrRes);
  for (let i = 0; i < D.xs.length; i++) {
    const res = D.ys[i] - (F.a + F.b * D.xs[i] + F.c * D.xs[i] ** 2);
    AR.g.appendChild(svgEl('circle', { cx: AR.sx(D.xs[i]), cy: AR.sy(res), r: 3.2, fill: '#4aa8ee', opacity: 0.8 }));
  }
  AR.g.appendChild(svgEl('line', { x1: AR.x0, y1: AR.sy(0), x2: AR.x1, y2: AR.sy(0), stroke: '#999', 'stroke-dasharray': '4 4' }));

  document.getElementById('parTab').innerHTML = `
    <tr><th>Model</th><th>Equation</th><th>R²</th><th>SSE</th></tr>
    <tr><td>Parabola</td><td class="m">y = ${F.a.toFixed(4)} + ${F.b.toFixed(4)}x ${F.c >= 0 ? '+' : '−'} ${Math.abs(F.c).toFixed(4)}x²</td><td class="n">${F.R2.toFixed(6)}</td><td class="n">${F.sse.toFixed(4)}</td></tr>
    <tr><td>Line</td><td class="m">y = ${(F.my - (F.sxy / F.sxx) * F.mx).toFixed(4)} + ${(F.sxy / F.sxx).toFixed(4)}x</td><td class="n">${F.r2lin.toFixed(6)}</td><td class="n">${(F.sst - F.sxy ** 2 / F.sxx).toFixed(4)}</td></tr>
  `;
  document.getElementById('parNote').innerHTML = Math.abs(F.c) < 1e-10
    ? '<b>c ≈ 0:</b> the parabola degenerates to the line, so R²<sub>par</sub> = r². The condition for equality holds.'
    : `<b>c = ${F.c.toFixed(4)} ≠ 0:</b> the quadratic term improves the fit, so R²<sub>par</sub> = ${F.R2.toFixed(4)} &gt; r² = ${F.r2lin.toFixed(4)}. R² is the square of the multiple correlation with (x, x²), not Pearson's r with x.`;

  document.getElementById('r2Kpis').innerHTML = `
    <div class="kpi"><div class="k">Current data</div><div class="v" style="font-size:1rem">${D.desc}</div></div>
    <div class="kpi good"><div class="k">R² (parabola)</div><div class="v">${F.R2.toFixed(4)}</div></div>
    <div class="kpi"><div class="k">r² (linear)</div><div class="v">${F.r2lin.toFixed(4)}</div></div>
    <div class="kpi ${Math.abs(F.c) < 1e-9 ? 'good' : 'bad'}"><div class="k">Equality</div><div class="v">${Math.abs(F.c) < 1e-9 ? 'yes' : 'no'}</div></div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  const sel = document.getElementById('pds');
  sel.innerHTML = '';
  for (const k in pDatasets) {
    const o = document.createElement('option');
    o.value = k; o.textContent = pDatasets[k].desc;
    sel.appendChild(o);
  }
  const c = document.createElement('option'); c.value = 'custom'; c.textContent = 'Your own data';
  sel.appendChild(c);
  pdsChanged();
  document.querySelector('#pcustBox button').addEventListener('click', updateParabola);
});