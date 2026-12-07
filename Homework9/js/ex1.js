let seed = 2327983;

function updatePoisson() {
  const lam = parseFloat(document.getElementById('lam').value) || 1.5;
  const n = Math.min(5000, Math.max(10, parseInt(document.getElementById('nArr').value) || 300));
  const sd = parseInt(document.getElementById('seed').value) || 1;
  const { taus, T } = poissonProcess(lam, n, sd);

  const mTau = mean(taus);
  const vTau = variance(taus);
  const expectedMean = 1 / lam;
  const expectedVar = 1 / lam / lam;
  document.getElementById('poisKpis').innerHTML = `
    <div class="kpi"><div class="k">Mean interarrival</div><div class="v">${mTau.toFixed(4)}</div><div class="k">theoretical: ${expectedMean.toFixed(4)}</div></div>
    <div class="kpi"><div class="k">Var interarrival</div><div class="v">${vTau.toFixed(4)}</div><div class="k">theoretical: ${expectedVar.toFixed(4)}</div></div>
    <div class="kpi"><div class="k">Mean arrival T<sub>n</sub></div><div class="v">${mean(T).toFixed(3)}</div><div class="k">theoretical: ${(n/lam).toFixed(3)}</div></div>
  `;

  const maxTau = Math.max(...taus) * 1.1;
  const bins = 30;
  const svgTau = document.getElementById('svgTau');
  const A1 = histogram(svgTau, taus, bins, [0, maxTau], [0, 1], '#4aa8ee', true);
  curve(A1, (x) => lam * Math.exp(-lam * x), [0, maxTau], '#e8590c');

  const maxT = Math.max(...T) * 1.05;
  const svgT = document.getElementById('svgT');
  const A2 = histogram(svgT, T, bins, [0, maxT], [0, 1], '#4aa8ee', true);
  const logFact = (k) => { let s = 0; for (let i = 2; i <= k; i++) s += Math.log(i); return s; };
  const logNorm = n * Math.log(lam) - logFact(n - 1);
  curve(A2, (t) => Math.exp(logNorm + (n - 1) * Math.log(t) - lam * t), [0.001, maxT], '#e8590c');

  document.getElementById('poisTab').innerHTML = `
    <tr><th>Quantity</th><th>Empirical</th><th>Theoretical</th></tr>
    <tr><td>E[τ]</td><td class="n">${mTau.toFixed(4)}</td><td class="n">${(1/lam).toFixed(4)}</td></tr>
    <tr><td>Var[τ]</td><td class="n">${vTau.toFixed(4)}</td><td class="n">${(1/lam**2).toFixed(4)}</td></tr>
    <tr><td>E[T<sub>n</sub>]</td><td class="n">${mean(T).toFixed(4)}</td><td class="n">${(n/lam).toFixed(4)}</td></tr>
    <tr><td>Var[T<sub>n</sub>]</td><td class="n">${variance(T).toFixed(4)}</td><td class="n">${(n/lam**2).toFixed(4)}</td></tr>
  `;
  document.getElementById('poisNote').textContent = `Simulated ${n} interarrivals with λ = ${lam}. The empirical moments approach the theoretical ones as n grows.`;
}

document.addEventListener('DOMContentLoaded', updatePoisson);