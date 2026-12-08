// --- Homework 9: Poisson Process & Parabolic Regression ---

// =======================================================
// PART 1.A: POISSON PROCESS SIMULATION
// =======================================================

function gammaPdf(t, k, lambda) {
  if (t <= 0) return k === 1 ? lambda : 0;
  let logFact = 0;
  for (let i = 2; i < k; i++) logFact += Math.log(i);
  const logVal = k * Math.log(lambda) + (k - 1) * Math.log(t) - lambda * t - logFact;
  return Math.exp(logVal);
}

function runPoissonSimulation() {
  const lambda = Math.max(0.1, parseFloat(document.getElementById("poissonRate").value) || 2.0);
  const k = Math.max(1, parseInt(document.getElementById("arrivalIndex").value) || 5);
  const M = Math.max(50, parseInt(document.getElementById("numSimTraj").value) || 1500);

  const interarrivals = [];
  const arrivals = [];

  for (let m = 0; m < M; m++) {
    let sK = 0;
    for (let i = 1; i <= k; i++) {
      // Inverse transform sampling for Exp(lambda): -ln(1 - U) / lambda
      const u = Math.max(1e-12, 1 - Math.random());
      const t_i = -Math.log(u) / lambda;
      if (i === 1) interarrivals.push(t_i);
      sK += t_i;
    }
    arrivals.push(sK);
  }

  drawDensityHistogram(
    "interarrivalCanvas",
    interarrivals,
    t => lambda * Math.exp(-lambda * t),
    "#2563eb"
  );

  drawDensityHistogram(
    "arrivalCanvas",
    arrivals,
    t => gammaPdf(t, k, lambda),
    "#16a34a"
  );

  updatePoissonStats(interarrivals, arrivals, lambda, k);
}

function drawDensityHistogram(canvasId, samples, pdfFn, curveColor) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = 35;

  ctx.clearRect(0, 0, w, h);

  const numBins = 22;
  const minVal = 0;
  const maxVal = Math.max(...samples) * 1.05 || 1;
  const binWidth = (maxVal - minVal) / numBins;
  const bins = new Array(numBins).fill(0);

  samples.forEach(v => {
    let idx = Math.floor((v - minVal) / binWidth);
    if (idx >= numBins) idx = numBins - 1;
    if (idx >= 0) bins[idx]++;
  });

  // Convert counts to empirical density
  const densities = bins.map(c => c / (samples.length * binWidth));

  // Sample theoretical curve to get vertical scale
  const curvePts = [];
  let maxCurve = 0;
  for (let i = 0; i <= 150; i++) {
    const x = minVal + (i / 150) * (maxVal - minVal);
    const y = pdfFn(x);
    if (isFinite(y)) {
      curvePts.push({ x, y });
      if (y > maxCurve) maxCurve = y;
    }
  }

  const maxY = Math.max(...densities, maxCurve) * 1.1 || 1;
  const chartW = w - 2 * pad;
  const chartH = h - 2 * pad;

  // Draw bars
  ctx.fillStyle = "#cbd5e1";
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1;
  for (let i = 0; i < numBins; i++) {
    const barH = (densities[i] / maxY) * chartH;
    const x = pad + i * (chartW / numBins);
    const y = h - pad - barH;
    ctx.fillRect(x, y, chartW / numBins - 1, barH);
    ctx.strokeRect(x, y, chartW / numBins - 1, barH);
  }

  // Draw theoretical PDF overlay
  ctx.strokeStyle = curveColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  curvePts.forEach((pt, idx) => {
    const px = pad + ((pt.x - minVal) / (maxVal - minVal)) * chartW;
    const py = h - pad - (pt.y / maxY) * chartH;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  // Axis labels
  ctx.fillStyle = "#475569";
  ctx.font = "10px sans-serif";
  ctx.fillText("0.0", pad, h - pad + 14);
  ctx.fillText(maxVal.toFixed(1), w - pad - 20, h - pad + 14);
}

function updatePoissonStats(interarrivals, arrivals, lambda, k) {
  const calcStats = arr => {
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (arr.length - 1);
    return { mean, variance };
  };

  const tStats = calcStats(interarrivals);
  const sStats = calcStats(arrivals);

  const tbody = document.querySelector("#poissonStatsTable tbody");
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td><strong>Interarrival T<sub>1</sub> ~ Exp(&lambda;)</strong></td>
      <td>${(1 / lambda).toFixed(4)}</td>
      <td><strong>${tStats.mean.toFixed(4)}</strong></td>
      <td>${(1 / (lambda * lambda)).toFixed(4)}</td>
      <td><strong>${tStats.variance.toFixed(4)}</strong></td>
    </tr>
    <tr>
      <td><strong>k-th Arrival S<sub>${k}</sub> ~ Gamma(${k}, &lambda;)</strong></td>
      <td>${(k / lambda).toFixed(4)}</td>
      <td><strong>${sStats.mean.toFixed(4)}</strong></td>
      <td>${(k / (lambda * lambda)).toFixed(4)}</td>
      <td><strong>${sStats.variance.toFixed(4)}</strong></td>
    </tr>
  `;
}

// =======================================================
// PART 2: PARABOLIC REGRESSION AND R^2 VS r^2
// =======================================================

const QUAD_PRESETS = {
  parabolic: [
    "-3, 14.2", "-2, 7.8", "-1, 3.1", "0, 1.9", "1, 2.8",
    "2, 6.2", "3, 11.9", "4, 19.5", "5, 29.1"
  ].join("\n"),

  symmetric: [
    "-4, 16", "-3, 9", "-2, 4", "-1, 1", "0, 0",
    "1, 1", "2, 4", "3, 9", "4, 16"
  ].join("\n"),

  linear: [
    "1, 3.1", "2, 5.0", "3, 7.2", "4, 8.9", "5, 11.1",
    "6, 13.0", "7, 15.2", "8, 16.9", "9, 19.1"
  ].join("\n")
};

function solveLinearSystem3x3(A, B) {
  const M = A.map((row, i) => [...row, B[i]]);
  const n = 3;

  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) pivot = row;
    }
    [M[col], M[pivot]] = [M[pivot], M[col]];
    if (Math.abs(M[col][col]) < 1e-12) return null;

    for (let row = col + 1; row < n; row++) {
      const factor = M[row][col] / M[col][col];
      for (let k = col; k <= n; k++) {
        M[row][k] -= factor * M[col][k];
      }
    }
  }

  const sol = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * sol[j];
    }
    sol[i] = sum / M[i][i];
  }
  return sol;
}

function runQuadraticRegression() {
  const raw = document.getElementById("quadDataInput").value;
  const pts = [];
  raw.split("\n").forEach(line => {
    const parts = line.trim().split(",");
    if (parts.length >= 2) {
      const x = parseFloat(parts[0].trim());
      const y = parseFloat(parts[1].trim());
      if (isFinite(x) && isFinite(y)) pts.push({ x, y });
    }
  });

  if (pts.length < 3) return;

  const n = pts.length;
  let sx = 0, sx2 = 0, sx3 = 0, sx4 = 0;
  let sy = 0, sxy = 0, sx2y = 0;

  pts.forEach(p => {
    const x2 = p.x * p.x;
    sx += p.x;
    sx2 += x2;
    sx3 += x2 * p.x;
    sx4 += x2 * x2;
    sy += p.y;
    sxy += p.x * p.y;
    sx2y += x2 * p.y;
  });

  const coeffs = solveLinearSystem3x3(
    [
      [n, sx, sx2],
      [sx, sx2, sx3],
      [sx2, sx3, sx4]
    ],
    [sy, sxy, sx2y]
  );

  if (!coeffs) return;
  const [a, b, c] = coeffs;

  // Linear fit for comparison
  const meanX = sx / n;
  const meanY = sy / n;
  let sXX = 0, sYY = 0, sXY = 0;
  pts.forEach(p => {
    sXX += Math.pow(p.x - meanX, 2);
    sYY += Math.pow(p.y - meanY, 2);
    sXY += (p.x - meanX) * (p.y - meanY);
  });

  const bLin = sXY / sXX;
  const aLin = meanY - bLin * meanX;
  const r = sXY / Math.sqrt(sXX * sYY);
  const r2 = r * r;

  // Quadratic R^2
  let ssResQuad = 0;
  pts.forEach(p => {
    const yHat = a + b * p.x + c * p.x * p.x;
    ssResQuad += Math.pow(p.y - yHat, 2);
  });
  const r2Quad = 1 - ssResQuad / sYY;

  document.querySelector("#quadStatsTable tbody").innerHTML = `
    <tr>
      <td><strong>Parabola Equation</strong></td>
      <td>y&#770; = ${a.toFixed(4)} + (${b.toFixed(4)})x + (${c.toFixed(4)})x<sup>2</sup></td>
    </tr>
    <tr>
      <td><strong>Linear Equation</strong></td>
      <td>y&#770; = ${aLin.toFixed(4)} + (${bLin.toFixed(4)})x</td>
    </tr>
    <tr>
      <td><strong>Pearson Correlation (r)</strong></td>
      <td>${r.toFixed(4)}</td>
    </tr>
    <tr>
      <td><strong>Linear R<sup>2</sup> (= r<sup>2</sup>)</strong></td>
      <td style="color: #2563eb; font-weight: bold;">${r2.toFixed(6)}</td>
    </tr>
    <tr>
      <td><strong>Parabolic R<sup>2</sup></strong></td>
      <td style="color: #16a34a; font-weight: bold;">${r2Quad.toFixed(6)}</td>
    </tr>
    <tr>
      <td><strong>Gain (R<sup>2</sup><sub>quad</sub> - r<sup>2</sup>)</strong></td>
      <td>+${Math.max(0, r2Quad - r2).toFixed(6)}</td>
    </tr>
  `;

  drawQuadCanvas(pts, a, b, c, aLin, bLin);
}

function drawQuadCanvas(pts, a, b, c, aLin, bLin) {
  const canvas = document.getElementById("quadCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = 40;

  ctx.clearRect(0, 0, w, h);

  let minX = Math.min(...pts.map(p => p.x));
  let maxX = Math.max(...pts.map(p => p.x));
  const spanX = (maxX - minX) || 1;
  minX -= spanX * 0.12;
  maxX += spanX * 0.12;

  const curveSamples = [];
  for (let i = 0; i <= 100; i++) {
    const x = minX + (i / 100) * (maxX - minX);
    curveSamples.push(a + b * x + c * x * x);
    curveSamples.push(aLin + bLin * x);
  }

  let minY = Math.min(...pts.map(p => p.y), ...curveSamples);
  let maxY = Math.max(...pts.map(p => p.y), ...curveSamples);
  const spanY = (maxY - minY) || 1;
  minY -= spanY * 0.12;
  maxY += spanY * 0.12;

  const mapX = x => pad + ((x - minX) / (maxX - minX)) * (w - 2 * pad);
  const mapY = y => h - pad - ((y - minY) / (maxY - minY)) * (h - 2 * pad);

  ctx.strokeStyle = "#cbd5e1";
  ctx.strokeRect(pad, pad, w - 2 * pad, h - 2 * pad);

  // Linear fit (blue)
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(mapX(minX), mapY(aLin + bLin * minX));
  ctx.lineTo(mapX(maxX), mapY(aLin + bLin * maxX));
  ctx.stroke();

  // Quadratic fit (green)
  ctx.strokeStyle = "#16a34a";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const x = minX + (i / 100) * (maxX - minX);
    const y = a + b * x + c * x * x;
    if (i === 0) ctx.moveTo(mapX(x), mapY(y));
    else ctx.lineTo(mapX(x), mapY(y));
  }
  ctx.stroke();

  // Scatter points
  ctx.fillStyle = "#1e293b";
  pts.forEach(p => {
    ctx.beginPath();
    ctx.arc(mapX(p.x), mapY(p.y), 4, 0, 2 * Math.PI);
    ctx.fill();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const poissonBtn = document.getElementById("runPoissonBtn");
  const quadPreset = document.getElementById("quadPreset");
  const quadInput = document.getElementById("quadDataInput");
  const quadBtn = document.getElementById("runQuadBtn");

  if (poissonBtn) poissonBtn.addEventListener("click", runPoissonSimulation);

  if (quadPreset && quadInput) {
    quadInput.value = QUAD_PRESETS[quadPreset.value];
    quadPreset.addEventListener("change", () => {
      quadInput.value = QUAD_PRESETS[quadPreset.value];
      runQuadraticRegression();
    });
  }
  if (quadBtn) quadBtn.addEventListener("click", runQuadraticRegression);

  runPoissonSimulation();
  runQuadraticRegression();
});