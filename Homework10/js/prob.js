// js/prob.js — minimal helpers used by ex1/ex2/ex3
function normalPdf(x, mu = 0, s = 1) {
  return Math.exp(-0.5 * Math.pow((x - mu) / s, 2)) / (s * Math.sqrt(2 * Math.PI));
}
function poissonPmf(k, lam) {
  if (k < 0) return 0;
  let f = 1; for (let i = 2; i <= k; i++) f *= i;
  return Math.exp(-lam) * Math.pow(lam, k) / f;
}
function binomPmf(n, k, p) {
  if (k < 0 || k > n) return 0;
  let c = 1; const kk = Math.min(k, n - k);
  for (let i = 1; i <= kk; i++) c = c * (n - kk + i) / i;
  return c * Math.pow(p, k) * Math.pow(1 - p, n - k);
}
function mean(a) { return a.reduce((s, x) => s + x, 0) / a.length; }
function variance(a) { const m = mean(a); return a.reduce((s, x) => s + (x - m) * (x - m), 0) / a.length; }