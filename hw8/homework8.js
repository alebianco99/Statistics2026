// --- Homework 8: Correlation and Dual Linear Regression ---

const REG_PRESETS = {
  positive: [
    "1, 2.1", "2, 3.8", "3, 5.2", "4, 6.9", "5, 8.1",
    "6, 10.4", "7, 11.8", "8, 13.5", "9, 15.1", "10, 16.9"
  ].join("\n"),

  negative: [
    "10, 18.5", "20, 16.2", "30, 14.8", "40, 11.9", "50, 10.1",
    "60, 8.4", "70, 6.1", "80, 4.5", "90, 2.8", "100, 1.2"
  ].join("\n"),

  nonlinear: [
    "-4, 16", "-3, 9", "-2, 4", "-1, 1", "0, 0",
    "1, 1", "2, 4", "3, 9", "4, 16"
  ].join("\n")
};

function parsePairs(raw) {
  const lines = raw.split("\n");
  const pts = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const parts = trimmed.split(",");
    if (parts.length >= 2) {
      const x = parseFloat(parts[0].trim());
      const y = parseFloat(parts[1].trim());
      if (isFinite(x) && isFinite(y)) {
        pts.push({ x, y });
      }
    }
  }
  return pts;
}

function computeRegressionAnalysis() {
  const raw = document.getElementById("regDataInput").value;
  const pts = parsePairs(raw);
  if (pts.length < 2) return;

  const n = pts.length;
  const meanX = pts.reduce((acc, p) => acc + p.x, 0) / n;
  const meanY = pts.reduce((acc, p) => acc + p.y, 0) / n;

  let sXX = 0;
  let sYY = 0;
  let sXY = 0;

  for (const p of pts) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sXX += dx * dx;
    sYY += dy * dy;
    sXY += dx * dy;
  }

  if (sXX === 0 || sYY === 0) return;

  // Regression 1: Y = a1 + b1 * X
  const b1 = sXY / sXX;
  const a1 = meanY - b1 * meanX;

  // Regression 2: X = a2 + b2 * Y
  const b2 = sXY / sYY;
  const a2 = meanX - b2 * meanY;

  // Pearson correlation r
  const r = sXY / Math.sqrt(sXX * sYY);

  // Signed geometric average of b1 and b2
  const sign = b1 >= 0 ? 1 : -1;
  const geomAvg = sign * Math.sqrt(Math.max(0, b1 * b2));
  const diff = Math.abs(r - geomAvg);

  updateRegTable({ n, meanX, meanY, a1, b1, a2, b2, r, geomAvg, diff });
  drawRegressionCanvas(pts, meanX, meanY, a1, b1, a2, b2);
}

function updateRegTable(res) {
  const tbody = document.querySelector("#regStatsTable tbody");
  if (!tbody) return;

  tbody.innerHTML = `
    <tr>
      <td><strong>Sample Size (n)</strong></td>
      <td>${res.n}</td>
    </tr>
    <tr>
      <td><strong>Centroid (x&#772;, y&#772;)</strong></td>
      <td>(${res.meanX.toFixed(4)}, ${res.meanY.toFixed(4)})</td>
    </tr>
    <tr>
      <td><strong>Line 1 (Y on X)</strong></td>
      <td>y&#770; = ${res.a1.toFixed(4)} + (${res.b1.toFixed(4)}) x</td>
    </tr>
    <tr>
      <td><strong>Line 2 (X on Y)</strong></td>
      <td>x&#770; = ${res.a2.toFixed(4)} + (${res.b2.toFixed(4)}) y</td>
    </tr>
    <tr>
      <td><strong>Pearson Correlation (r)</strong></td>
      <td><strong style="color: #2563eb;">${res.r.toFixed(6)}</strong></td>
    </tr>
    <tr>
      <td><strong>Signed Geometric Mean of Slopes</strong></td>
      <td><strong style="color: #16a34a;">${res.geomAvg.toFixed(6)}</strong></td>
    </tr>
    <tr>
      <td><strong>Verification |r - sgn(b<sub>1</sub>)&radic;(b<sub>1</sub>b<sub>2</sub>)|</strong></td>
      <td>${res.diff.toExponential(2)} (Exact Match)</td>
    </tr>
  `;
}

function drawRegressionCanvas(pts, meanX, meanY, a1, b1, a2, b2) {
  const canvas = document.getElementById("regCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const pad = 40;

  ctx.clearRect(0, 0, w, h);

  let minX = Math.min(...pts.map(p => p.x));
  let maxX = Math.max(...pts.map(p => p.x));
  let minY = Math.min(...pts.map(p => p.y));
  let maxY = Math.max(...pts.map(p => p.y));

  const spanX = (maxX - minX) || 1;
  const spanY = (maxY - minY) || 1;
  minX -= spanX * 0.15;
  maxX += spanX * 0.15;
  minY -= spanY * 0.15;
  maxY += spanY * 0.15;

  const mapX = x => pad + ((x - minX) / (maxX - minX)) * (w - 2 * pad);
  const mapY = y => h - pad - ((y - minY) / (maxY - minY)) * (h - 2 * pad);

  // Frame and grid
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.strokeRect(pad, pad, w - 2 * pad, h - 2 * pad);

  // Axis labels
  ctx.fillStyle = "#64748b";
  ctx.font = "10px sans-serif";
  ctx.fillText(minX.toFixed(1), pad, h - pad + 14);
  ctx.fillText(maxX.toFixed(1), w - pad - 20, h - pad + 14);
  ctx.fillText(maxY.toFixed(1), 6, pad + 4);
  ctx.fillText(minY.toFixed(1), 6, h - pad);

  // Line 1: Y on X (y = a1 + b1 * x)
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mapX(minX), mapY(a1 + b1 * minX));
  ctx.lineTo(mapX(maxX), mapY(a1 + b1 * maxX));
  ctx.stroke();

  // Line 2: X on Y (x = a2 + b2 * y), parameterized over y to avoid division by zero when b2 = 0
  ctx.strokeStyle = "#16a34a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mapX(a2 + b2 * minY), mapY(minY));
  ctx.lineTo(mapX(a2 + b2 * maxY), mapY(maxY));
  ctx.stroke();

  // Scatter points
  ctx.fillStyle = "#1e293b";
  for (const p of pts) {
    ctx.beginPath();
    ctx.arc(mapX(p.x), mapY(p.y), 4, 0, 2 * Math.PI);
    ctx.fill();
  }

  // Centroid (meanX, meanY)
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.arc(mapX(meanX), mapY(meanY), 5.5, 0, 2 * Math.PI);
  ctx.fill();
}

document.addEventListener("DOMContentLoaded", () => {
  const preset = document.getElementById("regPreset");
  const input = document.getElementById("regDataInput");
  const btn = document.getElementById("computeRegBtn");

  input.value = REG_PRESETS[preset.value];

  preset.addEventListener("change", () => {
    input.value = REG_PRESETS[preset.value];
    computeRegressionAnalysis();
  });

  btn.addEventListener("click", computeRegressionAnalysis);
  computeRegressionAnalysis();
});