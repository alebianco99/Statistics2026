// --- Homework 10: GBM vs. Ornstein-Uhlenbeck Simulation ---

function randNormal() {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function runSdeSimulation() {
  const T = Math.max(0.5, parseFloat(document.getElementById("simHorizon").value) || 5.0);
  const N = Math.max(20, parseInt(document.getElementById("simSteps").value) || 250);
  const M = Math.max(5, parseInt(document.getElementById("simPaths").value) || 30);
  const sigma = Math.max(0.01, parseFloat(document.getElementById("procSigma").value) || 0.35);

  const muGbm = parseFloat(document.getElementById("gbmMu").value) || 0.15;
  const thetaOu = Math.max(0.05, parseFloat(document.getElementById("ouTheta").value) || 1.5);
  const muOu = parseFloat(document.getElementById("ouMean").value);
  const eqOu = isFinite(muOu) ? muOu : 1.0;

  const dt = T / N;
  const s0 = 1.0;
  const x0 = eqOu + 1.5;

  const gbmPaths = [];
  const ouPaths = [];
  const gbmFinals = [];
  const ouFinals = [];

  const gbmMeanCurve = [];
  const ouMeanCurve = [];
  for (let i = 0; i <= N; i++) {
    const t = i * dt;
    gbmMeanCurve.push(s0 * Math.exp(muGbm * t));
    ouMeanCurve.push(x0 * Math.exp(-thetaOu * t) + eqOu * (1 - Math.exp(-thetaOu * t)));
  }

  const ouDecay = Math.exp(-thetaOu * dt);
  const ouStdStep = sigma * Math.sqrt((1 - Math.exp(-2 * thetaOu * dt)) / (2 * thetaOu));

  for (let m = 0; m < M; m++) {
    const gPath = [s0];
    const oPath = [x0];
    let sCurr = s0;
    let xCurr = x0;

    for (let i = 1; i <= N; i++) {
      const z1 = randNormal();
      const z2 = randNormal();

      // Exact GBM step
      sCurr = sCurr * Math.exp((muGbm - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * z1);
      gPath.push(sCurr);

      // Exact OU step
      xCurr = xCurr * ouDecay + eqOu * (1 - ouDecay) + ouStdStep * z2;
      oPath.push(xCurr);
    }

    gbmPaths.push(gPath);
    ouPaths.push(oPath);
    gbmFinals.push(sCurr);
    ouFinals.push(xCurr);
  }

  drawSdeCanvas("gbmCanvas", gbmPaths, gbmMeanCurve, T, "#2563eb");
  drawSdeCanvas("ouCanvas", ouPaths, ouMeanCurve, T, "#16a34a");
  updateSdeTable(gbmFinals, ouFinals, s0, x0, T, muGbm, thetaOu, eqOu, sigma);
}

function drawSdeCanvas(canvasId, paths, meanCurve, T, meanColor) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = 40;

  ctx.clearRect(0, 0, w, h);

  let minVal = Infinity;
  let maxVal = -Infinity;
  paths.forEach(p => {
    p.forEach(v => {
      if (v < minVal) minVal = v;
      if (v > maxVal) maxVal = v;
    });
  });
  meanCurve.forEach(v => {
    if (v < minVal) minVal = v;
    if (v > maxVal) maxVal = v;
  });

  if (minVal === maxVal) {
    minVal -= 1;
    maxVal += 1;
  }
  const margin = (maxVal - minVal) * 0.1;
  minVal -= margin;
  maxVal += margin;

  const N = meanCurve.length - 1;
  const mapX = step => pad + (step / N) * (w - 2 * pad);
  const mapY = val => h - pad - ((val - minVal) / (maxVal - minVal)) * (h - 2 * pad);

  // Grid and labels
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 4; i++) {
    const y = pad + (i * (h - 2 * pad)) / 4;
    ctx.moveTo(pad, y);
    ctx.lineTo(w - pad, y);
    const labelVal = maxVal - (i * (maxVal - minVal)) / 4;
    ctx.fillStyle = "#64748b";
    ctx.font = "10px sans-serif";
    ctx.fillText(labelVal.toFixed(2), 4, y + 3);
  }
  ctx.stroke();

  ctx.fillStyle = "#64748b";
  ctx.fillText("t=0", pad, h - pad + 14);
  ctx.fillText(`t=${T}`, w - pad - 20, h - pad + 14);

  // Sample trajectories
  paths.forEach((path, idx) => {
    ctx.strokeStyle = `hsla(${(idx * 137.5) % 360}, 65%, 48%, 0.45)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const x = mapX(i);
      const y = mapY(path[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });

  // Theoretical expectation curve
  ctx.strokeStyle = meanColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const x = mapX(i);
    const y = mapY(meanCurve[i]);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function updateSdeTable(gbmFinals, ouFinals, s0, x0, T, muGbm, thetaOu, eqOu, sigma) {
  const empStats = arr => {
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / Math.max(1, arr.length - 1);
    return { mean, variance };
  };

  const gEmp = empStats(gbmFinals);
  const oEmp = empStats(ouFinals);

  const gTheoMean = s0 * Math.exp(muGbm * T);
  const gTheoVar = s0 * s0 * Math.exp(2 * muGbm * T) * (Math.exp(sigma * sigma * T) - 1);

  const oTheoMean = x0 * Math.exp(-thetaOu * T) + eqOu * (1 - Math.exp(-thetaOu * T));
  const oTheoVar = ((sigma * sigma) / (2 * thetaOu)) * (1 - Math.exp(-2 * thetaOu * T));

  const tbody = document.querySelector("#sdeStatsTable tbody");
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td><strong>Geometric Brownian Motion (S<sub>T</sub>)</strong></td>
      <td>${gTheoMean.toFixed(4)}</td>
      <td><strong>${gEmp.mean.toFixed(4)}</strong></td>
      <td>${gTheoVar.toFixed(4)}</td>
      <td><strong>${gEmp.variance.toFixed(4)}</strong></td>
    </tr>
    <tr>
      <td><strong>Ornstein-Uhlenbeck (X<sub>T</sub>)</strong></td>
      <td>${oTheoMean.toFixed(4)}</td>
      <td><strong>${oEmp.mean.toFixed(4)}</strong></td>
      <td>${oTheoVar.toFixed(4)}</td>
      <td><strong>${oEmp.variance.toFixed(4)}</strong></td>
    </tr>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("runSdeBtn");
  if (btn) btn.addEventListener("click", runSdeSimulation);
  runSdeSimulation();
});