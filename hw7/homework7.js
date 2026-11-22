// --- Homework 7: Convergence Modes & Bayesian Updating ---

function runConvergenceSim() {
  const nMax = parseInt(document.getElementById("convSteps").value) || 200;
  const m = parseInt(document.getElementById("convTrials").value) || 40;
  const p = 0.5;
  const sigma = Math.sqrt(p * (1 - p));

  const llnPaths = [];
  const cltPaths = [];

  for (let j = 0; j < m; j++) {
    let sum = 0;
    const lln = [];
    const clt = [];
    for (let n = 1; n <= nMax; n++) {
      sum += Math.random() < p ? 1 : 0;
      const mean = sum / n;
      lln.push(mean);
      clt.push((Math.sqrt(n) * (mean - p)) / sigma);
    }
    llnPaths.push(lln);
    cltPaths.push(clt);
  }

  drawLines("llnCanvas", llnPaths, nMax, 0, 1, 0.5);
  drawLines("cltCanvas", cltPaths, nMax, -4, 4, 0);
}

function drawLines(canvasId, paths, nMax, yMin, yMax, refLine) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = 30;

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#e2e8f0";
  ctx.strokeRect(pad, pad, w - 2 * pad, h - 2 * pad);

  const mapY = val => h - pad - ((val - yMin) / (yMax - yMin)) * (h - 2 * pad);
  const mapX = step => pad + ((step - 1) / Math.max(1, nMax - 1)) * (w - 2 * pad);

  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, mapY(refLine));
  ctx.lineTo(w - pad, mapY(refLine));
  ctx.stroke();

  paths.forEach((path, idx) => {
    ctx.strokeStyle = `hsla(${(idx * 137.5) % 360}, 65%, 45%, 0.45)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < path.length; i++) {
      const x = mapX(i + 1);
      const y = Math.max(pad, Math.min(h - pad, mapY(path[i])));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
}

function logBeta(a, b) {
  return logGamma(a) + logGamma(b) - logGamma(a + b);
}

function logGamma(z) {
  const c = [
    76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5
  ];
  let x = z;
  let y = z;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) {
    y += 1;
    ser += c[j] / y;
  }
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}

function betaPdf(x, a, b) {
  if (x <= 0 || x >= 1) return 0;
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - logBeta(a, b));
}

function runBayesUpdate() {
  const a0 = Math.max(0.1, parseFloat(document.getElementById("priorAlpha").value) || 2);
  const b0 = Math.max(0.1, parseFloat(document.getElementById("priorBeta").value) || 8);
  const N = Math.max(1, parseInt(document.getElementById("obsTrials").value) || 20);
  const k = Math.max(0, Math.min(N, parseInt(document.getElementById("obsSuccess").value) || 12));
  document.getElementById("obsSuccess").value = k;

  const a1 = a0 + k;
  const b1 = b0 + (N - k);

  const priorMean = a0 / (a0 + b0);
  const postMean = a1 / (a1 + b1);
  const priorVar = (a0 * b0) / (Math.pow(a0 + b0, 2) * (a0 + b0 + 1));
  const postVar = (a1 * b1) / (Math.pow(a1 + b1, 2) * (a1 + b1 + 1));

  document.querySelector("#bayesTable tbody").innerHTML = `
    <tr>
      <td><strong>Parameters</strong></td>
      <td>Beta(${a0}, ${b0})</td>
      <td>Beta(${a1}, ${b1})</td>
    </tr>
    <tr>
      <td><strong>Mean E[&theta;]</strong></td>
      <td>${priorMean.toFixed(4)}</td>
      <td><strong>${postMean.toFixed(4)}</strong></td>
    </tr>
    <tr>
      <td><strong>Variance Var(&theta;)</strong></td>
      <td>${priorVar.toFixed(5)}</td>
      <td><strong>${postVar.toFixed(5)}</strong></td>
    </tr>
  `;

  drawBetaComparison(a0, b0, a1, b1);
}

function drawBetaComparison(a0, b0, a1, b1) {
  const canvas = document.getElementById("bayesCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = 30;

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#e2e8f0";
  ctx.strokeRect(pad, pad, w - 2 * pad, h - 2 * pad);

  const steps = 200;
  const priorPts = [];
  const postPts = [];
  let maxY = 1;

  for (let i = 1; i < steps; i++) {
    const x = i / steps;
    const py = betaPdf(x, a0, b0);
    const qy = betaPdf(x, a1, b1);
    if (isFinite(py)) priorPts.push({ x, y: py });
    if (isFinite(qy)) postPts.push({ x, y: qy });
    maxY = Math.max(maxY, isFinite(py) ? py : 0, isFinite(qy) ? qy : 0);
  }

  const plotCurve = (pts, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const px = pad + pt.x * (w - 2 * pad);
      const py = h - pad - (pt.y / maxY) * (h - 2 * pad);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  };

  plotCurve(priorPts, "#2563eb");
  plotCurve(postPts, "#16a34a");
}

document.addEventListener("DOMContentLoaded", () => {
  const convBtn = document.getElementById("runConvBtn");
  const bayesBtn = document.getElementById("runBayesBtn");
  if (convBtn) convBtn.addEventListener("click", runConvergenceSim);
  if (bayesBtn) bayesBtn.addEventListener("click", runBayesUpdate);
  runConvergenceSim();
  runBayesUpdate();
});