"use strict";
let X = [], Y = [], LAB = ["x", "y"], iSeed = 2327983;
const f3 = x => Number.isFinite(x) ? (+x.toPrecision(4)).toString() : "—";
const fe = x => x === 0 ? "0" : Math.abs(x) < 1e-3 ? x.toExponential(1) : f3(x);
const fp = p => p < 1e-4 ? p.toExponential(2) : (+p.toPrecision(3)).toString();
function copyCode(id, btn) {
  const t = $(id).innerText.replace(/^Copy\n?/, ""), done = () => { btn.textContent = "Copied"; setTimeout(() => btn.textContent = "Copy", 1400); };
  try { navigator.clipboard.writeText(t).then(done, done); } catch (e) { done(); }
}
/* ---------------- datasets ---------------- */
const MT_WT = [2.62, 2.875, 2.32, 3.215, 3.44, 3.46, 3.57, 3.19, 3.15, 3.44, 3.44, 4.07, 3.73, 3.78, 5.25, 5.424, 5.345, 2.2, 1.615, 1.835, 2.465, 3.52, 3.435, 3.84, 3.845, 1.935, 2.14, 1.513, 3.17, 2.77, 3.57, 2.78];
const MT_MPG = [21, 21, 22.8, 21.4, 18.7, 18.1, 14.3, 24.4, 22.8, 19.2, 17.8, 16.4, 17.3, 15.2, 10.4, 10.4, 14.7, 32.4, 30.4, 33.9, 21.5, 15.5, 15.2, 13.3, 19.2, 27.3, 26, 30.4, 15.8, 19.7, 15, 21.4];
const AX = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];
const DATASETS = [
  { id: "a1", name: "Anscombe I (linear, noisy)", x: AX, y: [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68], lab: ["x", "y"], desc: "Anscombe (1973), set I: a textbook linear relation with scatter. All four Anscombe sets have r = 0.816 and the line y = 3.00 + 0.500x." },
  { id: "a2", name: "Anscombe II (curved)", x: AX, y: [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74], lab: ["x", "y"], desc: "Anscombe set II: a perfect parabola-like arc. r is the same as in set I, but a straight line is the wrong model." },
  { id: "a3", name: "Anscombe III (one outlier)", x: AX, y: [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73], lab: ["x", "y"], desc: "Anscombe set III: a perfect line except for one outlier, which pulls r down and tilts the fitted line." },
  { id: "a4", name: "Anscombe IV (one leverage point)", x: [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], y: [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89], lab: ["x", "y"], desc: "Anscombe set IV: x is constant except for one point, which alone determines the slope and r." },
  { id: "mt", name: "Cars: weight vs fuel economy (mtcars, n = 32)", x: MT_WT, y: MT_MPG, lab: ["weight (1000 lb)", "mpg"], desc: "32 car models (Motor Trend, 1974): weight (1000 lb) and fuel consumption (miles per gallon). Heavier cars consume more: strong negative correlation." },
  { id: "sim", name: "Simulation: bivariate normal with chosen ρ", sim: true, lab: ["x", "y"], desc: "n pairs from a standard bivariate normal with correlation ρ (seeded generator): the sample r fluctuates around ρ by about (1−ρ²)/√n." },
  { id: "cust", name: "My own data (paste)", cust: true, lab: ["x", "y"], desc: "Your own pairs." }
];
function dsChanged() { update(); }
function loadData() {
  const d = DATASETS.find(q => q.id === $("ds").value); LAB = d.lab; $("dsDesc").innerHTML = d.desc; $("dsMsg").textContent = "";
  $("simBox").classList.toggle("hidden", !d.sim); $("custBox").classList.toggle("hidden", !d.cust);
  if (d.sim) {
    const n = Math.max(3, Math.min(5000, Math.round(+$("simN").value) || 60)), rho = Math.max(-.99, Math.min(.99, +$("simR").value || 0)), g = gauss(rng((+$("simSeed").value || 1) >>> 0));
    X = []; Y = []; for (let i = 0; i < n; i++) { const u = g(), v = g(); X.push(+u.toFixed(3)); Y.push(+(rho * u + Math.sqrt(1 - rho * rho) * v).toFixed(3)); }
  } else if (d.cust) {
    X = []; Y = []; $("custTxt").value.split(/\r?\n/).forEach(l => { const p = l.trim().split(/[,;\t ]+/).map(Number); if (p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && l.trim() !== "") { X.push(p[0]); Y.push(p[1]); } });
  } else { X = d.x.slice(); Y = d.y.slice(); }
}
/* ---------------- statistics ---------------- */
function stats(xs, ys) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, syy = 0, sxy = 0; for (let i = 0; i < n; i++) { const dx = xs[i] - mx, dy = ys[i] - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
  const o = { n, mx, my, sxx, syy, sxy };
  if (sxx <= 0 || syy <= 0 || n < 3) return o;
  o.r = sxy / Math.sqrt(sxx * syy); o.b = sxy / sxx; o.a = my - o.b * mx; o.b2 = sxy / syy; o.a2 = mx - o.b2 * my;
  o.sx = Math.sqrt(sxx / (n - 1)); o.sy = Math.sqrt(syy / (n - 1));
  o.sse = Math.max(0, syy - sxy * sxy / sxx); o.ok = true;
  return o;
}
function pvalR(r, n) { const df = n - 2, t = r * Math.sqrt(df) / Math.sqrt(Math.max(1e-300, 1 - r * r)); return { t, p: Math.abs(r) >= 1 ? 0 : betainc(df / (df + t * t), df / 2, 0.5) }; }
const pad = (lo, hi) => { const d = (hi - lo) || 1; return [lo - 0.07 * d, hi + 0.07 * d]; };
const scatterSeries = (xs, ys, color, name) => ({ name, color, marker: true, pts: xs.flatMap((x, i) => [[x, ys[i]], null]) });
/* ---------------- main update ---------------- */
function update() {
  loadData();
  const raw = $("rawTab"), S = stats(X, Y), n = X.length;
  const lim = Math.min(n, 40);
  raw.innerHTML = `<tr><th>i</th><th>${LAB[0]}</th><th>${LAB[1]}</th><th>x &minus; x&#772;</th><th>y &minus; y&#772;</th><th>(x &minus; x&#772;)(y &minus; y&#772;)</th></tr>` + X.slice(0, lim).map((x, i) => `<tr><td class="m">${i + 1}</td><td class="n">${x}</td><td class="n">${Y[i]}</td><td class="n">${f3(x - S.mx)}</td><td class="n">${f3(Y[i] - S.my)}</td><td class="n">${f3((x - S.mx) * (Y[i] - S.my))}</td></tr>`).join("") + (n > lim ? `<tr><td colspan="6">… ${n - lim} more pairs (n = ${n})</td></tr>` : "");
  if (!S.ok) {
    $("dsMsg").textContent = n < 3 ? "At least 3 valid pairs are needed." : "One of the variables is constant (S_xx = 0 or S_yy = 0): the correlation and one of the regression lines are undefined.";
    ["corKpis", "corTab", "corNote", "regKpis", "regTab", "regNote", "twoKpis", "twoTab", "twoNote"].forEach(i => $(i).innerHTML = ""); ["svgScat", "svgReg", "svgRes", "svgTwo"].forEach(i => $(i).innerHTML = ""); runIndep(); return;
  }
  const { mx, my, sxx, syy, sxy, r, a, b, a2, b2, sx, sy } = S, pv = pvalR(r, n), kp = (k, v, c) => `<div class="kpi ${c || ""}"><div class="k">${k}</div><div class="v">${v}</div></div>`;
  const [xl, xh] = pad(Math.min(...X), Math.max(...X)), [yl, yh] = pad(Math.min(...Y), Math.max(...Y));
  // 2 correlation
  $("corKpis").innerHTML = kp("n", n) + kp("r", f3(r), Math.abs(r) > .7 ? "good" : "") + kp("r²", f3(r * r)) + kp("covariance (n−1)", f3(sxy / (n - 1))) + kp("p-value (ρ = 0)", fp(pv.p), pv.p < .05 ? "good" : "bad");
  chart($("svgScat"), { series: [scatterSeries(X, Y, COL.B, "data"), { color: COL.W, dash: "5 4", width: 1.2, opacity: .7, pts: [[xl, my], [xh, my]] }, { color: COL.W, dash: "5 4", width: 1.2, opacity: .7, pts: [[mx, yl], [mx, yh]] }, { name: "centroid (x̄, ȳ)", color: COL.Y, marker: true, pts: [[mx, my]] }], xmin: xl, xmax: xh, ymin: yl, ymax: yh, xlabel: LAB[0], ylabel: LAB[1], perRow: 2, H: 340 });
  const z = Math.atanh(r), se = 1 / Math.sqrt(n - 3), ci = n > 3 ? [Math.tanh(z - 1.959964 * se), Math.tanh(z + 1.959964 * se)] : null;
  $("corTab").innerHTML = `<tr><th>Quantity</th><th>Value</th></tr><tr><td>x&#772;, ȳ</td><td class="n">${f3(mx)}, ${f3(my)}</td></tr><tr><td>s<sub>x</sub>, s<sub>y</sub> (n&minus;1)</td><td class="n">${f3(sx)}, ${f3(sy)}</td></tr><tr><td>S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub></td><td class="n">${f3(sxx)}, ${f3(syy)}, ${f3(sxy)}</td></tr><tr><td>Cov (divisor n&minus;1 | n)</td><td class="n">${f3(sxy / (n - 1))} | ${f3(sxy / n)}</td></tr><tr><td><b>r = S<sub>xy</sub>/&radic;(S<sub>xx</sub>S<sub>yy</sub>)</b></td><td class="n"><b>${(+r.toFixed(6)).toString()}</b></td></tr><tr><td>t = r&radic;(n&minus;2)/&radic;(1&minus;r&sup2;), df = n&minus;2</td><td class="n">${f3(pv.t)}</td></tr><tr><td>two-sided p-value for H<sub>0</sub>: &rho; = 0</td><td class="n">${fp(pv.p)}</td></tr><tr><td>95% CI for &rho; (Fisher z)</td><td class="n">${ci ? `[${f3(ci[0])}, ${f3(ci[1])}]` : "n &le; 3"}</td></tr>`;
  const strength = Math.abs(r) > .9 ? "very strong" : Math.abs(r) > .7 ? "strong" : Math.abs(r) > .4 ? "moderate" : Math.abs(r) > .15 ? "weak" : "negligible";
  $("corNote").innerHTML = `r = ${f3(r)}: a <b>${strength} ${r >= 0 ? "positive" : "negative"}</b> linear association. Both the covariance (${f3(sxy / (n - 1))}) and r have the sign of S<sub>xy</sub>, but only r is unit-free: it is the covariance of the standardised variables.`;
  // 3 regression
  const fit = x => a + b * x, res = X.map((x, i) => Y[i] - fit(x)), sse = res.reduce((s, e) => s + e * e, 0), sst = syy, ssr = sst - sse, R2 = ssr / sst;
  const se2 = n > 2 ? Math.sqrt(sse / (n - 2)) : NaN, seb = se2 / Math.sqrt(sxx), tb = b / seb;
  $("regKpis").innerHTML = kp("slope b", f3(b)) + kp("intercept a", f3(a)) + kp("R² = r²", f3(R2)) + kp("residual s<sub>e</sub>", f3(se2)) + kp("SSE", f3(sse));
  const showSeg = n <= 80, segs = showSeg ? X.map((x, i) => ({ color: COL.R, width: 1, opacity: .6, pts: [[x, Y[i]], [x, fit(x)]] })) : [];
  chart($("svgReg"), { series: [...segs, scatterSeries(X, Y, COL.B, "data"), { name: `ŷ = ${f3(a)} + ${f3(b)}x`, color: COL.Y, width: 2.8, pts: [[xl, fit(xl)], [xh, fit(xh)]] }], xmin: xl, xmax: xh, ymin: yl, ymax: yh, xlabel: LAB[0], ylabel: LAB[1], perRow: 1, H: 340 });
  const fv = X.map(fit), [fl, fh] = pad(Math.min(...fv), Math.max(...fv)), rmax = Math.max(...res.map(Math.abs)) * 1.15 || 1;
  chart($("svgRes"), { series: [scatterSeries(fv, res, COL.G, "residuals e = y − ŷ")], hlines: [{ y: 0, color: COL.W, dash: "5 4" }], xmin: fl, xmax: fh, ymin: -rmax, ymax: rmax, xlabel: "fitted ŷ", ylabel: "residual", perRow: 1, H: 340 });
  // normal equations by Cramer + perturbation check
  const Sx = X.reduce((s, v) => s + v, 0), Sy = Y.reduce((s, v) => s + v, 0), Sxx = X.reduce((s, v) => s + v * v, 0), Sxy = X.reduce((s, v, i) => s + v * Y[i], 0), det = n * Sxx - Sx * Sx;
  const bC = (n * Sxy - Sx * Sy) / det, aC = (Sy * Sxx - Sx * Sxy) / det, Q = (aa, bb) => X.reduce((s, x, i) => s + (Y[i] - aa - bb * x) ** 2, 0), dd = 0.01 * (Math.abs(b) + Math.abs(a) + 1);
  let qmin = Infinity; for (const da of [-dd, 0, dd]) for (const db of [-dd, 0, dd]) if (da || db) qmin = Math.min(qmin, Q(a + da, b + db));
  const sumE = res.reduce((s, e) => s + e, 0), sumXE = res.reduce((s, e, i) => s + e * X[i], 0);
  $("regTab").innerHTML = `<tr><th>Step</th><th>Value</th></tr><tr><td>Slope b = S<sub>xy</sub>/S<sub>xx</sub></td><td class="n"><b>${(+b.toFixed(6)).toString()}</b></td></tr><tr><td>Intercept a = ȳ &minus; b x&#772;</td><td class="n"><b>${(+a.toFixed(6)).toString()}</b></td></tr><tr><td>Check: normal equations solved with Cramer&rsquo;s rule (a, b)</td><td class="n">${(+aC.toFixed(6)).toString()}, ${(+bC.toFixed(6)).toString()}</td></tr><tr><td>Q(a, b) = SSE</td><td class="n">${f3(Q(a, b))}</td></tr><tr><td>Smallest Q on the 8 neighbours (a &plusmn; ${f3(dd)}, b &plusmn; ${f3(dd)})</td><td class="n">${f3(qmin)} &gt; ${f3(Q(a, b))} ${qmin > Q(a, b) ? "&#10003;" : "&#10007;"}</td></tr><tr><td>&sum; e<sub>i</sub> (must be 0), &sum; x<sub>i</sub>e<sub>i</sub> (must be 0)</td><td class="n">${fe(sumE)}, ${fe(sumXE)}</td></tr><tr><td>SST = SSR + SSE &nbsp; (S<sub>yy</sub> = ${f3(sst)})</td><td class="n">${f3(ssr)} + ${f3(sse)} = ${f3(ssr + sse)}</td></tr><tr><td>R&sup2; = SSR/SST &nbsp; vs &nbsp; r&sup2;</td><td class="n">${f3(R2)} = ${f3(r * r)}</td></tr><tr><td>SE(b) = s<sub>e</sub>/&radic;S<sub>xx</sub>, t = b/SE(b)</td><td class="n">${f3(seb)}, ${f3(tb)}</td></tr>`;
  $("regNote").innerHTML = `Interpretation: each extra unit of ${LAB[0]} is associated with a change of <b>${f3(b)}</b> in the mean of ${LAB[1]}; the line explains ${(100 * R2).toFixed(1)}% of the variance of y. The t statistic of the slope (${f3(tb)}) equals the one of r (${f3(pv.t)}): testing &beta; = 0 and &rho; = 0 is the same test.`;
  // 4 two lines
  const geo = Math.sign(b) * Math.sqrt(b * b2), m2 = 1 / b2, ang1 = Math.atan(b) * 180 / Math.PI, ang2 = Math.atan2(1, b2) * 180 / Math.PI * (b2 < 0 ? -1 : 1);
  const zx = X.map(v => (v - mx) / sx), zy = Y.map(v => (v - my) / sy), zs = stats(zx, zy);
  $("twoKpis").innerHTML = kp("b (y on x)", f3(b)) + kp("b′ (x on y)", f3(b2)) + kp("b · b′", f3(b * b2)) + kp("r²", f3(r * r)) + kp("±√(b b′)", f3(geo), Math.abs(geo - r) < 1e-9 ? "good" : "bad") + kp("r", f3(r));
  const lineYX = [[xl, a + b * xl], [xh, a + b * xh]], lineXY = Math.abs(b2) > 1e-12 ? [[xl, (xl - a2) / b2], [xh, (xh - a2) / b2]] : [[a2, yl], [a2, yh]];
  chart($("svgTwo"), { series: [scatterSeries(X, Y, COL.W, "data"), { name: `y on x: ŷ = ${f3(a)} + ${f3(b)}x`, color: COL.B, width: 2.6, pts: lineYX }, { name: `x on y: x̂ = ${f3(a2)} + ${f3(b2)}y`, color: COL.R, width: 2.6, pts: lineXY }, { name: "centroid", color: COL.Y, marker: true, pts: [[mx, my]] }], xmin: xl, xmax: xh, ymin: yl, ymax: yh, xlabel: LAB[0], ylabel: LAB[1], perRow: 1, H: 360 });
  $("twoTab").innerHTML = `<tr><th>Verification</th><th>Value</th></tr><tr><td>b = S<sub>xy</sub>/S<sub>xx</sub></td><td class="n">${(+b.toFixed(6)).toString()}</td></tr><tr><td>b&prime; = S<sub>xy</sub>/S<sub>yy</sub></td><td class="n">${(+b2.toFixed(6)).toString()}</td></tr><tr><td>b &middot; b&prime;</td><td class="n">${(+(b * b2).toFixed(6)).toString()}</td></tr><tr><td>r&sup2;</td><td class="n">${(+(r * r).toFixed(6)).toString()}</td></tr><tr><td>sign(b)&radic;(b b&prime;) &nbsp; (geometric mean)</td><td class="n"><b>${(+geo.toFixed(6)).toString()}</b></td></tr><tr><td>r computed directly</td><td class="n"><b>${(+r.toFixed(6)).toString()}</b></td></tr><tr><td>| r &minus; geometric mean |</td><td class="n">${fe(Math.abs(r - geo))} ${Math.abs(r - geo) < 1e-9 ? "&#10003;" : "&#10007;"}</td></tr><tr><td>Check: slope of the regression of z<sub>y</sub> on z<sub>x</sub> (standardised data)</td><td class="n">${(+zs.b.toFixed(6)).toString()} ${Math.abs(zs.b - r) < 1e-9 ? "&#10003;" : "&#10007;"}</td></tr><tr><td>b = r s<sub>y</sub>/s<sub>x</sub> &nbsp;|&nbsp; b&prime; = r s<sub>x</sub>/s<sub>y</sub></td><td class="n">${f3(r * sy / sx)} | ${f3(r * sx / sy)}</td></tr><tr><td>Slope of line 2 in the (x, y) plane = 1/b&prime; = b/r&sup2;</td><td class="n">${f3(m2)} = ${f3(b / (r * r))}</td></tr><tr><td>Angle of the two lines with the x axis</td><td class="n">${f3(ang1)}&deg;, ${f3(ang2)}&deg;</td></tr>`;
  $("twoNote").innerHTML = `Same data, two different lines: slopes ${f3(b)} and ${f3(m2)} in the same plane (ratio 1/r&sup2; = ${f3(1 / (r * r))}). With r = ${f3(r)} the geometric mean of ${f3(b)} and ${f3(b2)} is exactly r. Use y on x to predict y from x, and x on y to predict x from y: inverting the first line does <b>not</b> give the second one unless |r| = 1.`;
  runIndep();
}
/* ---------------- 5. independence experiment ---------------- */
function simPair(model, g, N) {
  const u = 2 * g() - 1;
  if (model === "ind") return [u, 2 * g() - 1];
  if (model === "sq") return [u, u * u + 0.05 * N()];
  if (model === "circ") { const t = 2 * Math.PI * g(); return [Math.cos(t), Math.sin(t)]; }
  return [u, u + 0.3 * N()];
}
function runIndep() {
  const model = $("iM").value, n = Math.max(10, Math.min(5000, Math.round(+$("iN").value) || 200)), M = Math.max(100, Math.min(20000, Math.round(+$("iR").value) || 2000));
  const truth = { ind: 0, sq: 0, circ: 0, lin: 0.5774 / Math.sqrt(1 / 3 + 0.09) }[model];
  const g = rng(iSeed >>> 0), N1 = gauss(g), xs = [], ys = [];
  for (let i = 0; i < n; i++) { const p = simPair(model, g, N1); xs.push(p[0]); ys.push(p[1]); }
  const s = stats(xs, ys), rs = [];
  const g2 = rng((iSeed + 99991) >>> 0), N2 = gauss(g2);
  for (let k = 0; k < M; k++) { const a = [], b = []; for (let i = 0; i < n; i++) { const p = simPair(model, g2, N2); a.push(p[0]); b.push(p[1]); } rs.push(stats(a, b).r); }
  const m = rs.reduce((p, q) => p + q, 0) / M, sd = Math.sqrt(rs.reduce((p, q) => p + (q - m) ** 2, 0) / (M - 1)), small = rs.filter(v => Math.abs(v) < 0.1).length / M;
  const [xl, xh] = pad(Math.min(...xs), Math.max(...xs)), [yl, yh] = pad(Math.min(...ys), Math.max(...ys));
  chart($("svgInd"), { series: [scatterSeries(xs, ys, COL.B, "sample"), { name: `line: ŷ = ${f3(s.a)} + ${f3(s.b)}x`, color: COL.Y, width: 2.6, pts: [[xl, s.a + s.b * xl], [xh, s.a + s.b * xh]] }], xmin: xl, xmax: xh, ymin: yl, ymax: yh, xlabel: "x", ylabel: "y", perRow: 1, H: 340 });
  const dep = model === "ind" ? "independent" : "<b>dependent</b>";
  $("indFinds").innerHTML = `<b>${dep}${model === "ind" || model === "lin" ? "" : ", yet uncorrelated"}</b><div class="tblwrap"><table class="res"><tr><td>True &rho;</td><td class="n">${f3(truth)}</td></tr><tr><td>r of the sample shown (n = ${n})</td><td class="n">${f3(s.r)}</td></tr><tr><td>mean of r over ${M} samples</td><td class="n">${f3(m)}</td></tr><tr><td>sd of r over ${M} samples</td><td class="n">${f3(sd)}</td></tr><tr><td>1/&radic;(n&minus;1) (sd of r if independent)</td><td class="n">${f3(1 / Math.sqrt(n - 1))}</td></tr><tr><td>share of samples with |r| &lt; 0.1</td><td class="n">${(100 * small).toFixed(1)}%</td></tr></table></div><ul class="plain"><li>${model === "ind" ? "Independence forces &rho; = 0: the sample r is centred at 0 and fluctuates by about 1/&radic;n." : model === "lin" ? "A linear dependence gives a large r: correlation detects it." : "Y is a function of X, yet E[XY] = E[X]E[Y] so &rho; = 0: r is centred at 0 exactly as under independence. The converse of the theorem fails."}</li></ul>`;
}
/* ---------------- init ---------------- */
$("ds").innerHTML = DATASETS.map(d => `<option value="${d.id}">${d.name}</option>`).join("");
update();
