import * as THREE from "three";

// Seeded PRNG for organic hand-drawn jitter, scissor-cut edges & watercolor blooms
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Subtle hand-scissored polygon helper (gentle organic hand-cut feel, never overly jagged)
function buildHandCutPoints(pts, rand, stepLen = 52, wobble = 2.6) {
  const scaledWobble = Math.min(3.2, wobble * 0.36);
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(1, Math.round(dist / stepLen));
    const nx = -(b[1] - a[1]) / (dist || 1);
    const ny = (b[0] - a[0]) / (dist || 1);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const jitter = s === 0 ? 0 : (rand() - 0.5) * 2 * scaledWobble;
      out.push([
        a[0] + (b[0] - a[0]) * t + nx * jitter,
        a[1] + (b[1] - a[1]) * t + ny * jitter,
      ]);
    }
  }
  return out;
}

function fillPath(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
}

// Stroke gently irregular hand-cut cardstock border (thick cream scissor edge + dark brown ink cut line)
function drawHandCutCardBase(ctx, pts, rand, outerW = 26, innerW = 16, wobble = 2.6) {
  const cutPts = buildHandCutPoints(pts, rand, 50, wobble);
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  fillPath(ctx, cutPts);
  ctx.lineWidth = outerW;
  ctx.strokeStyle = "#36281c";
  ctx.stroke();
  ctx.lineWidth = innerW;
  ctx.strokeStyle = "#f7efe0";
  ctx.stroke();
  ctx.fillStyle = "#f3ead9";
  ctx.fill();
  ctx.restore();
  return cutPts;
}

// Cold-pressed watercolor cotton paper texture overlay
function addWatercolorPaper(ctx, w, h, strength = 1.0, seed = 101) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < Math.floor(4200 * strength); i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 2 + rand() * 10;
    const ang = rand() * Math.PI * 2;
    const dark = rand() > 0.48;
    ctx.strokeStyle = dark
      ? `rgba(74, 58, 40, ${0.065 * strength})`
      : `rgba(255, 251, 242, ${0.07 * strength})`;
    ctx.lineWidth = 0.5 + rand() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  for (let i = 0; i < Math.floor(1100 * strength); i++) {
    const x = rand() * w;
    const y = rand() * h;
    ctx.fillStyle = `rgba(92, 74, 54, ${0.06 * strength * rand()})`;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
  ctx.restore();
}

// Rich Watercolor + Alcohol-Marker Wash Bleeds for ALL blank paper areas
function addMarkerWatercolorWash(ctx, w, h, palette, seed = 77, density = 1.0) {
  const rand = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < Math.floor(26 * density); i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const rx = (0.12 + rand() * 0.24) * w;
    const ry = rx * (0.55 + rand() * 0.72);
    const rot = (rand() - 0.5) * 1.5;
    const col = palette[Math.floor(rand() * palette.length)];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
    g.addColorStop(0, `rgba(${col}, 0.05)`);
    g.addColorStop(0.68, `rgba(${col}, 0.16)`);
    g.addColorStop(0.92, `rgba(${col}, 0.23)`);
    g.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < Math.floor(42 * density); i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 110 + rand() * 270;
    const thick = 28 + rand() * 52;
    const ang = -0.35 + (rand() - 0.5) * 0.6;
    const col = palette[Math.floor(rand() * palette.length)];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    const mg = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
    mg.addColorStop(0, `rgba(${col}, 0)`);
    mg.addColorStop(0.15, `rgba(${col}, 0.14)`);
    mg.addColorStop(0.85, `rgba(${col}, 0.15)`);
    mg.addColorStop(1, `rgba(${col}, 0)`);
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.roundRect(-len / 2, -thick / 2, len, thick, thick * 0.42);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < Math.floor(80 * density); i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1.6 + rand() * 5.6;
    const col = palette[Math.floor(rand() * palette.length)];
    ctx.fillStyle = `rgba(${col}, ${0.16 + rand() * 0.18})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Expressive storybook cartoon sepia-ink pen stroke
function inkLine(ctx, x1, y1, x2, y2, rand, lw = 2.8, color = "#34261a") {
  const steps = Math.max(3, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 16));
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const jx = (rand() - 0.5) * 2.2;
    const jy = (rand() - 0.5) * 2.2;
    ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function inkStrokePoly(ctx, pts, rand, lw = 3.0, color = "#34261a") {
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    inkLine(ctx, a[0], a[1], b[0], b[1], rand, lw, color);
  }
}

export function createPaperBumpTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 512);
  const rand = mulberry32(42);
  for (let i = 0; i < 4800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1 + rand() * 3.6;
    const v = 96 + Math.floor(rand() * 62);
    ctx.fillStyle = `rgba(${v},${v},${v},0.48)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const ang = rand() * Math.PI * 2;
    const len = 3 + rand() * 8;
    const v = rand() > 0.5 ? 156 : 100;
    ctx.strokeStyle = `rgba(${v},${v},${v},0.45)`;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

// Thick stacked cream paper-edge texture (gives chunky collector hardcover book look!)
export function createPageEdgeStackTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e8dcc4";
  ctx.fillRect(0, 0, 256, 256);
  const rand = mulberry32(99);
  for (let y = 0; y < 256; y += 5) {
    const shade = 205 + Math.floor(rand() * 36);
    ctx.fillStyle = `rgb(${shade}, ${shade - 12}, ${shade - 32})`;
    ctx.fillRect(0, y, 256, 2.5);
    ctx.fillStyle = "rgba(82, 62, 42, 0.28)";
    ctx.fillRect(0, y + 3, 256, 1.2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

// =========================================================
// COVER & BACK COVER (Updated seal to 「湖博」!)
// =========================================================
export function createCoverTexture() {
  const w = 1024, h = 1360;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const rand = mulberry32(7);

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#234741");
  grad.addColorStop(0.5, "#17342f");
  grad.addColorStop(1, "#0f221f");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  addWatercolorPaper(ctx, w, h, 1.2, 7);

  const rg = ctx.createRadialGradient(w * 0.5, h * 0.54, 40, w * 0.5, h * 0.54, 460);
  rg.addColorStop(0, "rgba(226, 188, 112, 0.18)");
  rg.addColorStop(1, "rgba(0, 0, 0, 0.26)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#ddb96e";
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 48, w - 96, h - 96);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(221, 185, 110, 0.65)";
  ctx.strokeRect(66, 66, w - 132, h - 132);

  const drawCorner = (cx, cy, sx, sy) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.strokeStyle = "#ddb96e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 56); ctx.lineTo(0, 0); ctx.lineTo(56, 0);
    ctx.moveTo(14, 42); ctx.lineTo(14, 14); ctx.lineTo(42, 14);
    ctx.moveTo(26, 26); ctx.lineTo(42, 26);
    ctx.stroke();
    ctx.restore();
  };
  drawCorner(76, 76, 1, 1);
  drawCorner(w - 76, 76, -1, 1);
  drawCorner(76, h - 76, 1, -1);
  drawCorner(w - 76, h - 76, -1, -1);

  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.fillRect(0, 0, 28, h);
  ctx.fillStyle = "rgba(221, 185, 110, 0.45)";
  ctx.fillRect(32, 0, 3, h);

  ctx.fillStyle = "rgba(236, 210, 156, 0.88)";
  ctx.font = '600 23px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("H U B E I   P R O V I N C I A L   M U S E U M", w * 0.5, 162);

  ctx.fillStyle = "#f2d89c";
  ctx.font = '700 88px "Noto Serif SC", "Songti SC", serif';
  ctx.fillText("湖北省博物馆", w * 0.5, 288);

  ctx.fillStyle = "#bd3e2e";
  ctx.fillRect(w * 0.5 - 155, 326, 310, 3);
  ctx.fillStyle = "#e6ca8f";
  ctx.font = '500 32px "Noto Serif SC", "Noto Sans SC", serif';
  ctx.fillText("荆 楚 瑰 宝  ·  手 绘 立 体 书", w * 0.5, 384);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.62);
  ctx.strokeStyle = "rgba(221, 185, 110, 0.52)";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 275, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(221, 185, 110, 0.25)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 255, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = "rgba(221, 185, 110, 0.16)";
  ctx.strokeStyle = "#eccb84";
  ctx.lineWidth = 3.2;
  fillPath(ctx, [[-118, -75], [-76, -138], [76, -138], [118, -75]]);
  ctx.fill(); ctx.stroke();
  fillPath(ctx, [[-194, -15], [-142, -68], [142, -68], [194, -15]]);
  ctx.fill(); ctx.stroke();
  for (let x = -130; x <= 130; x += 26) {
    inkLine(ctx, x * 0.72, -68, x * 1.15, -15, rand, 1.4, "rgba(236,204,132,0.58)");
  }
  ctx.fillStyle = "rgba(236, 204, 132, 0.85)";
  for (let i = -5; i <= 5; i++) ctx.fillRect(i * 26 - 3, -14, 6, 62);
  ctx.strokeRect(-205, 48, 410, 20);
  ctx.strokeRect(-225, 68, 450, 22);

  ctx.strokeStyle = "#ddb96e";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-155, 125); ctx.lineTo(155, 125); ctx.stroke();
  for (let i = -3; i <= 3; i++) {
    const bx = i * 42;
    const bh = 38 + (3 - Math.abs(i)) * 7;
    ctx.beginPath();
    ctx.moveTo(bx - 12, 128); ctx.lineTo(bx + 12, 128);
    ctx.lineTo(bx + 16, 128 + bh);
    ctx.quadraticCurveTo(bx, 120 + bh, bx - 16, 128 + bh);
    ctx.closePath();
    ctx.fillStyle = "rgba(221, 185, 110, 0.28)";
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // Official 「湖博」 Vermilion Seal!
  ctx.save();
  ctx.translate(w - 175, h - 180);
  ctx.fillStyle = "#b03428";
  ctx.fillRect(0, 0, 68, 68);
  ctx.strokeStyle = "#f4e1c4";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(5, 5, 58, 58);
  ctx.fillStyle = "#f8ecd8";
  ctx.font = '700 24px "Noto Serif SC", serif';
  ctx.textAlign = "center";
  ctx.fillText("湖", 34, 30);
  ctx.fillText("博", 34, 56);
  ctx.restore();

  ctx.fillStyle = "rgba(236, 210, 156, 0.82)";
  ctx.font = '500 22px "Noto Serif SC", "Noto Sans SC", serif';
  ctx.textAlign = "center";
  ctx.fillText("湖博 · 南北主馆 · 镇馆文物 · 手绘精装版", w * 0.5, h - 108);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createBackCoverTexture() {
  const w = 1024, h = 1360;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#17342f";
  ctx.fillRect(0, 0, w, h);
  addWatercolorPaper(ctx, w, h, 1.0, 19);
  ctx.strokeStyle = "rgba(221, 185, 110, 0.5)";
  ctx.lineWidth = 4;
  ctx.strokeRect(52, 52, w - 104, h - 104);
  ctx.fillStyle = "rgba(236, 210, 156, 0.65)";
  ctx.font = '500 26px "Noto Serif SC", serif';
  ctx.textAlign = "center";
  ctx.fillText("湖博 · 东湖之滨", w * 0.5, h * 0.5);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================
// SPREAD 1 GROUND PAGES — LONGITUDINAL AXIS ALONG SPINE!
// Top = South Pavilion -> Middle = North Pavilion -> Front = North Front Plaza
// Left & Right = Full lush cartoon park lawns, curved paths, flowers & East Lake!
// =========================================================
export function createSpread1GroundTexture(side) {
  const w = 1024, h = 1360;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const rand = mulberry32(side === "left" ? 231 : 232);

  // Warm archival paper + FULL lush watercolor & marker park base (zero blank emptiness!)
  ctx.fillStyle = "#e8e3ce";
  ctx.fillRect(0, 0, w, h);

  addMarkerWatercolorWash(
    ctx,
    w,
    h,
    [
      "124, 174, 112", // rich storybook park grass marker
      "152, 192, 124", // bright sunlit lawn gouache
      "94, 156, 168",  // East Lake cerulean watercolor
      "214, 188, 134", // warm sandstone plaza wash
      "172, 194, 146", // soft spring foliage wash
    ],
    side === "left" ? 241 : 242,
    1.55
  );

  // Full lush green cartoon park carpet filling left/right flanks
  const lawnG = ctx.createLinearGradient(0, 0, 0, h);
  lawnG.addColorStop(0, "rgba(126, 174, 118, 0.62)");
  lawnG.addColorStop(0.55, "rgba(148, 188, 122, 0.68)");
  lawnG.addColorStop(1, "rgba(132, 172, 110, 0.62)");
  ctx.fillStyle = lawnG;
  ctx.fillRect(0, 0, w, h);

  // East Lake curving gracefully along top outer corners
  ctx.fillStyle = "rgba(88, 154, 172, 0.78)";
  ctx.beginPath();
  if (side === "left") {
    ctx.moveTo(0, 0); ctx.lineTo(w * 0.68, 0);
    ctx.bezierCurveTo(w * 0.45, 190, w * 0.24, 240, 0, 310);
  } else {
    ctx.moveTo(w, 0); ctx.lineTo(w * 0.32, 0);
    ctx.bezierCurveTo(w * 0.55, 190, w * 0.76, 240, w, 310);
  }
  ctx.closePath();
  ctx.fill();

  // ---- CENTRAL LONGITUDINAL AXIS ALONG THE SPINE (South -> North -> Front Plaza!) ----
  const spineX = side === "left" ? w : 0;
  const dir = side === "left" ? -1 : 1; // direction going outward from spine

  // 1. South Pavilion stone platform (Top along spine: y = 80..440)
  ctx.fillStyle = "#ebe2ce";
  ctx.fillRect(side === "left" ? w - 410 : 0, 80, 410, 360);
  // 2. Connecting central axial courtyard between South & North Pavilions (y = 440..590)
  ctx.fillStyle = "#e3d9c3";
  ctx.fillRect(side === "left" ? w - 260 : 0, 440, 260, 150);
  // 3. North Pavilion grand stone terrace (Middle along spine: y = 590..940)
  ctx.fillStyle = "#eee5d2";
  ctx.fillRect(side === "left" ? w - 480 : 0, 590, 480, 350);
  // 4. North Pavilion Front Small Plaza (Bottom along spine: y = 940..1285, matches aerial photo!)
  ctx.fillStyle = "#ebe2ce";
  ctx.beginPath();
  ctx.moveTo(spineX, 940);
  ctx.lineTo(spineX + dir * 430, 940);
  ctx.quadraticCurveTo(spineX + dir * 440, 1180, spineX + dir * 320, 1280);
  ctx.lineTo(spineX, 1280);
  ctx.closePath();
  ctx.fill();

  // Hand-drawn ink paving grid & axial plaza steps
  for (let y = 110; y <= 1250; y += 44) {
    const span = y < 440 ? 395 : y < 590 ? 245 : y < 940 ? 465 : 370;
    inkLine(ctx, spineX, y, spineX + dir * span, y, rand, 1.3, "rgba(96, 78, 58, 0.3)");
  }

  // Iconic North Pavilion Front Plaza: Circular manicured green ring + REFLECTION POOL WITH WATER + Cross Walkways!
  // Outer landscaped green hedge circle
  ctx.fillStyle = "#88b36a";
  ctx.beginPath();
  ctx.arc(spineX, 1085, 168, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#f4ecdc";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(spineX, 1085, 146, 0, Math.PI * 2);
  ctx.stroke();

  // Inner blue-teal reflection pool water under the cross-shaped bridge!
  const poolG = ctx.createRadialGradient(spineX, 1085, 16, spineX, 1085, 128);
  poolG.addColorStop(0, "#5cb4c4");
  poolG.addColorStop(0.65, "#3d8ea6");
  poolG.addColorStop(1, "#2a6980");
  ctx.fillStyle = poolG;
  ctx.beginPath();
  ctx.arc(spineX, 1085, 124, 0, Math.PI * 2);
  ctx.fill();

  // Hand-drawn watercolor ripples inside the pool
  for (let r = 28; r <= 108; r += 26) {
    ctx.strokeStyle = "rgba(230, 248, 252, 0.42)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(spineX, 1085, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#e8dfd0";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(spineX, 1085, 124, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#483828";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(spineX, 1085, 168, 0, Math.PI * 2);
  ctx.stroke();

  // Painted stone cross-bridge approach paths (horizontal + vertical arms)
  ctx.fillStyle = "#efe6d4";
  ctx.fillRect(side === "left" ? w - 182 : 0, 1062, 182, 46);
  ctx.fillRect(side === "left" ? w - 26 : 0, 915, 26, 340);
  inkLine(ctx, spineX, 1062, spineX + dir * 182, 1062, rand, 1.8, "#584838");
  inkLine(ctx, spineX, 1108, spineX + dir * 182, 1108, rand, 1.8, "#584838");

  // Curved cartoon park footpaths winding through the left/right tree lawns!
  ctx.strokeStyle = "#e8dec7";
  ctx.lineWidth = 42;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (side === "left") {
    ctx.moveTo(w - 420, 1080);
    ctx.bezierCurveTo(320, 1040, 190, 820, 210, 560);
    ctx.bezierCurveTo(220, 380, 340, 250, w - 380, 260);
  } else {
    ctx.moveTo(420, 1080);
    ctx.bezierCurveTo(w - 320, 1040, w - 190, 820, w - 210, 560);
    ctx.bezierCurveTo(w - 220, 380, w - 340, 250, 380, 260);
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(88, 70, 50, 0.42)";
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Hand-drawn cartoon grass tufts & tiny wildflowers across the lawns
  for (let i = 0; i < 65; i++) {
    const gx = 40 + rand() * (w - 80);
    const gy = 80 + rand() * (h - 180);
    if (Math.abs(gx - spineX) < 440) continue;
    inkLine(ctx, gx, gy, gx - 6, gy - 14, rand, 1.7, "#3e5c34");
    inkLine(ctx, gx, gy, gx + 1, gy - 16, rand, 1.7, "#3e5c34");
    inkLine(ctx, gx, gy, gx + 7, gy - 13, rand, 1.7, "#3e5c34");
    if (rand() > 0.72) {
      ctx.fillStyle = rand() > 0.5 ? "#f5d77f" : "#e89a88";
      ctx.beginPath(); ctx.arc(gx + 3, gy - 16, 4.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Hand-lettered corner captions
  ctx.fillStyle = "#2f2419";
  ctx.font = '700 30px "Noto Serif SC", "Noto Sans SC", serif';
  if (side === "left") {
    ctx.textAlign = "left";
    ctx.fillText("湖博 · 南北主馆中轴全景", 54, h - 66);
    ctx.fillStyle = "#524637";
    ctx.font = '500 18px "Noto Sans SC", sans-serif';
    ctx.fillText("上：南馆新馆  ·  中：北馆高台  ·  前：中轴广场", 54, h - 36);
  } else {
    ctx.textAlign = "right";
    ctx.fillText("东湖之滨 · 园林绿荫", w - 54, h - 66);
    ctx.fillStyle = "#524637";
    ctx.font = '500 18px "Noto Sans SC", sans-serif';
    ctx.fillText("沿书脊纵向连通 · 手绘纸艺立体展开", w - 54, h - 36);
  }

  addWatercolorPaper(ctx, w, h, 1.15, side === "left" ? 21 : 22);

  // Soft center fold crease shadow
  const gGrad = side === "left"
    ? ctx.createLinearGradient(w - 88, 0, w, 0)
    : ctx.createLinearGradient(0, 0, 88, 0);
  if (side === "left") {
    gGrad.addColorStop(0, "rgba(44, 32, 20, 0)");
    gGrad.addColorStop(1, "rgba(36, 26, 16, 0.28)");
    ctx.fillStyle = gGrad;
    ctx.fillRect(w - 88, 0, 88, h);
  } else {
    gGrad.addColorStop(0, "rgba(36, 26, 16, 0.28)");
    gGrad.addColorStop(1, "rgba(44, 32, 20, 0)");
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, 0, 88, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// =========================================================
// SPREAD 2 GROUND PAGES (Rich Saturated Watercolor & Marker Collage)
// =========================================================
export function createSpread2GroundTexture(side) {
  const w = 1024, h = 1360;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const rand = mulberry32(side === "left" ? 301 : 302);

  ctx.fillStyle = "#f0e5cf";
  ctx.fillRect(0, 0, w, h);

  addMarkerWatercolorWash(
    ctx,
    w,
    h,
    side === "left"
      ? ["188, 86, 68", "216, 174, 102", "126, 162, 148", "198, 152, 114"]
      : ["82, 128, 178", "134, 174, 186", "212, 178, 112", "182, 146, 122"],
    side === "left" ? 311 : 312,
    1.55
  );

  // Expressive hand-inked double border
  inkStrokePoly(ctx, [[34, 34], [w - 34, 34], [w - 34, h - 34], [34, h - 34]], rand, 2.8, "rgba(132, 92, 42, 0.55)");

  if (side === "left") {
    // Organic tilted Chu lacquer exhibition carpet
    ctx.save();
    ctx.translate(w * 0.5, h * 0.47);
    ctx.rotate(-0.03);
    ctx.fillStyle = "rgba(142, 42, 34, 0.88)";
    ctx.beginPath(); ctx.roundRect(-410, -370, 820, 740, 22); ctx.fill();
    ctx.strokeStyle = "#e0bc70"; ctx.lineWidth = 5;
    ctx.strokeRect(-388, -348, 776, 696);
    ctx.restore();

    ctx.fillStyle = "#3a2818";
    ctx.font = '700 34px "Noto Serif SC", "Noto Sans SC", serif';
    ctx.textAlign = "left";
    ctx.fillText("湖博镇馆 · 曾侯乙编钟", 74, h - 92);
    ctx.fillStyle = "#66523e";
    ctx.font = '500 19px "Noto Sans SC", sans-serif';
    ctx.fillText("战国早期 · 六十五件青铜礼乐重器（点击听古乐）", 74, h - 58);
  } else {
    // Staggered organic blue-and-white + obsidian exhibition mats
    ctx.save();
    ctx.translate(620, 440);
    ctx.rotate(0.04);
    ctx.fillStyle = "rgba(196, 214, 228, 0.84)";
    ctx.beginPath(); ctx.roundRect(-295, -245, 590, 490, 20); ctx.fill();
    ctx.strokeStyle = "#2b5687"; ctx.lineWidth = 3.5;
    ctx.strokeRect(-278, -228, 556, 456);
    ctx.restore();

    ctx.save();
    ctx.translate(420, 955);
    ctx.rotate(-0.04);
    ctx.fillStyle = "rgba(38, 32, 27, 0.9)";
    ctx.beginPath(); ctx.roundRect(-330, -145, 660, 290, 16); ctx.fill();
    ctx.strokeStyle = "#d4ae60"; ctx.lineWidth = 3.5;
    ctx.strokeRect(-314, -129, 628, 258);
    ctx.restore();

    ctx.fillStyle = "#3a2818";
    ctx.font = '700 32px "Noto Serif SC", "Noto Sans SC", serif';
    ctx.textAlign = "right";
    ctx.fillText("越王勾践剑 · 元青花四爱图梅瓶", w - 74, h - 92);
    ctx.fillStyle = "#66523e";
    ctx.font = '500 19px "Noto Sans SC", sans-serif';
    ctx.fillText("春秋青铜名剑  &  元代青花瓷绝品", w - 74, h - 58);
  }

  addWatercolorPaper(ctx, w, h, 1.2, side === "left" ? 31 : 32);

  const gGrad = side === "left"
    ? ctx.createLinearGradient(w - 88, 0, w, 0)
    : ctx.createLinearGradient(0, 0, 88, 0);
  if (side === "left") {
    gGrad.addColorStop(0, "rgba(44, 32, 20, 0)");
    gGrad.addColorStop(1, "rgba(36, 26, 16, 0.28)");
    ctx.fillStyle = gGrad;
    ctx.fillRect(w - 88, 0, 88, h);
  } else {
    gGrad.addColorStop(0, "rgba(36, 26, 16, 0.28)");
    gGrad.addColorStop(1, "rgba(44, 32, 20, 0)");
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, 0, 88, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// =========================================================
// LONGITUDINAL SPINE-STRADDLING BUILDINGS (SPLIT AT x = W/2!)
// 1. SOUTH PAVILION (Top along spine, z ≈ -2.05)
// =========================================================
let _southSpineCanvas = null;
function buildSouthSpinePanorama() {
  if (_southSpineCanvas) return _southSpineCanvas;
  const W = 1280, H = 640;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const rand = mulberry32(511);

  const sil = [
    [68, 608], [68, 354], [96, 232], [320, 232], [414, 108],
    [866, 108], [960, 232], [1184, 232], [1212, 354], [1156, 398],
    [1156, 540], [1192, 540], [1192, 608],
  ];
  const cutPts = drawHandCutCardBase(ctx, sil, rand, 30, 20, 8.5);

  ctx.save();
  fillPath(ctx, cutPts);
  ctx.clip();

  // Warm stone podium
  ctx.fillStyle = "#dfd3bd"; ctx.fillRect(68, 536, 1130, 76);

  // Dark slate-blue glass gallery ground floor with lively cartoon reflections
  ctx.fillStyle = "#2d4352"; ctx.fillRect(142, 386, 996, 152);
  ctx.fillStyle = "rgba(246, 232, 198, 0.24)";
  for (let x = 180; x < 1080; x += 110) {
    fillPath(ctx, [[x, 388], [x + 48, 388], [x + 14, 536], [x - 28, 536]]);
    ctx.fill();
  }
  for (let x = 170; x <= 1110; x += 68) {
    inkLine(ctx, x, 386, x, 536, rand, 2.4, "#e6dcc8");
  }
  // Entrance canopy
  ctx.fillStyle = "#f4ecdc"; ctx.fillRect(496, 446, 288, 22);
  inkStrokePoly(ctx, [[496, 446], [784, 446], [784, 468], [496, 468]], rand, 2.8);

  // Iconic cantilevered white-travertine upper block (warm gouache)
  const wg = ctx.createLinearGradient(0, 232, 0, 394);
  wg.addColorStop(0, "#f7f1e3"); wg.addColorStop(1, "#e5dac6");
  ctx.fillStyle = wg; ctx.fillRect(68, 232, 1144, 162);
  for (let x = 110; x < 1180; x += 82) {
    inkLine(ctx, x, 234, x, 392, rand, 1.6, "rgba(92, 76, 58, 0.36)");
  }
  ctx.fillStyle = "#314858"; ctx.fillRect(126, 280, 1028, 58);
  for (let x = 176; x < 1130; x += 64) {
    ctx.fillStyle = "#e6ddca"; ctx.fillRect(x, 280, 8, 58);
  }
  inkStrokePoly(ctx, [[126, 280], [1154, 280], [1154, 338], [126, 338]], rand, 2.8);
  inkLine(ctx, 68, 392, 1212, 392, rand, 3.2);

  // Cartoon glazed cobalt-blue Chu crown roof
  const crown = [[320, 232], [414, 108], [866, 108], [960, 232]];
  const cg = ctx.createLinearGradient(0, 108, 0, 232);
  cg.addColorStop(0, "#214663"); cg.addColorStop(1, "#356689");
  fillPath(ctx, crown); ctx.fillStyle = cg; ctx.fill();
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    inkLine(ctx, 414 + t * 452, 110, 328 + t * 624, 228, rand, 2.0, "rgba(18, 34, 48, 0.58)");
  }
  ctx.fillStyle = "#f5ede0"; ctx.fillRect(314, 222, 652, 14);
  inkStrokePoly(ctx, crown, rand, 3.2);

  // Subtle center spine fold crease at x = 640
  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = "rgba(68, 52, 36, 0.5)";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(640, 106); ctx.lineTo(640, 608); ctx.stroke();
  ctx.restore();

  addWatercolorPaper(ctx, W, H, 0.9, 512);
  ctx.restore();
  _southSpineCanvas = c;
  return c;
}

export function createSouthSpineHalfTexture(side) {
  const full = buildSouthSpinePanorama();
  const c = document.createElement("canvas");
  c.width = 640; c.height = 640;
  const ctx = c.getContext("2d");
  ctx.drawImage(full, side === "left" ? 0 : 640, 0, 640, 640, 0, 0, 640, 640);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// =========================================================
// 2. NORTH PAVILION 一主两翼 (Middle along spine, z ≈ -0.15, straddling x = 0!)
// =========================================================
let _northSpineCanvas = null;
function buildNorthSpinePanorama() {
  if (_northSpineCanvas) return _northSpineCanvas;
  const W = 1536, H = 720;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const rand = mulberry32(521);

  // Symmetrical one-main-two-wings North Pavilion straddling the center fold (x = 768)
  const sil = [
    [48, 686], [48, 466], [26, 458], [108, 344], [308, 344], [326, 366],
    [358, 366], [322, 356], [442, 232], [492, 232], [492, 180], [452, 174], [588, 56],
    [948, 56], [1084, 174], [1044, 180], [1044, 232], [1094, 232], [1214, 356], [1178, 366],
    [1210, 366], [1228, 344], [1428, 344], [1510, 458], [1488, 466], [1488, 686],
  ];
  const cutPts = drawHandCutCardBase(ctx, sil, rand, 32, 22, 9.0);

  ctx.save();
  fillPath(ctx, cutPts);
  ctx.clip();

  // Grand stone terrace + central ceremonial stairs
  ctx.fillStyle = "#dfd4bf"; ctx.fillRect(48, 566, 1440, 122);
  ctx.fillStyle = "#eee5d3"; ctx.fillRect(88, 526, 1360, 44);
  ctx.fillStyle = "#f7f0e2"; ctx.fillRect(638, 532, 260, 154);
  for (let y = 550; y <= 670; y += 22) {
    inkLine(ctx, 638, y, 898, y, rand, 2.2, "#544332");
  }

  // Left & Right symmetrical side wings (东西配殿)
  const drawWing = (x0, x1) => {
    ctx.fillStyle = "#ede4d3"; ctx.fillRect(x0 + 20, 458, x1 - x0 - 40, 110);
    ctx.fillStyle = "#3c3228"; ctx.fillRect(x0 + 44, 470, x1 - x0 - 88, 94);
    for (let x = x0 + 38; x <= x1 - 54; x += 48) {
      ctx.fillStyle = "#f5ede0"; ctx.fillRect(x, 460, 20, 106);
      inkStrokePoly(ctx, [[x, 460], [x + 20, 460], [x + 20, 566], [x, 566]], rand, 1.9);
    }
    const roof = [[x0, 460], [x0 + 82, 344], [x1 - 82, 344], [x1, 460]];
    const rg = ctx.createLinearGradient(0, 344, 0, 460);
    rg.addColorStop(0, "#1f4460"); rg.addColorStop(1, "#336285");
    fillPath(ctx, roof); ctx.fillStyle = rg; ctx.fill();
    for (let i = 0; i <= 11; i++) {
      const t = i / 11;
      inkLine(ctx, x0 + 82 + t * (x1 - x0 - 164), 346, x0 + 12 + t * (x1 - x0 - 24), 456, rand, 1.8, "rgba(18,32,44,0.55)");
    }
    ctx.fillStyle = "#f5ede0"; ctx.fillRect(x0, 450, x1 - x0, 12);
    inkStrokePoly(ctx, roof, rand, 2.8);
  };
  drawWing(28, 358);
  drawWing(1178, 1508);

  // Central Grand North Pavilion Colonnade
  ctx.fillStyle = "#efe7d6"; ctx.fillRect(360, 386, 816, 146);
  ctx.fillStyle = "#382f26"; ctx.fillRect(402, 404, 732, 124);
  const dg = ctx.createLinearGradient(0, 412, 0, 528);
  dg.addColorStop(0, "#745534"); dg.addColorStop(1, "#bc9358");
  ctx.fillStyle = dg; ctx.fillRect(674, 424, 188, 104);
  for (let i = 0; i < 11; i++) {
    const cx = 382 + i * 74;
    ctx.fillStyle = "#f6efe1"; ctx.fillRect(cx, 390, 26, 138);
    ctx.fillStyle = "rgba(84,66,48,0.22)"; ctx.fillRect(cx + 18, 390, 8, 138);
    inkStrokePoly(ctx, [[cx, 390], [cx + 26, 390], [cx + 26, 528], [cx, 528]], rand, 2.1);
  }

  // Lower glazed cobalt-blue hip roof
  const lowR = [[324, 386], [442, 232], [1094, 232], [1212, 386]];
  const lrg = ctx.createLinearGradient(0, 232, 0, 386);
  lrg.addColorStop(0, "#1f4562"); lrg.addColorStop(0.55, "#326487"); lrg.addColorStop(1, "#1c3b54");
  fillPath(ctx, lowR); ctx.fillStyle = lrg; ctx.fill();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    inkLine(ctx, 442 + t * 652, 234, 336 + t * 864, 380, rand, 1.9, "rgba(16,30,44,0.58)");
  }
  ctx.fillStyle = "#f5ede0"; ctx.fillRect(320, 376, 896, 15);
  ctx.fillStyle = "#d4aa5a"; ctx.fillRect(360, 391, 816, 7);
  inkStrokePoly(ctx, lowR, rand, 3.2);

  // Clerestory + Upper Double-Eave Roof
  ctx.fillStyle = "#ece4d3"; ctx.fillRect(492, 180, 552, 54);
  ctx.fillStyle = "#41372e";
  for (let x = 516; x <= 996; x += 48) {
    ctx.fillRect(x, 192, 28, 30);
    inkStrokePoly(ctx, [[x, 192], [x + 28, 192], [x + 28, 222], [x, 222]], rand, 1.7);
  }
  const topR = [[452, 178], [588, 56], [948, 56], [1084, 178]];
  const trg = ctx.createLinearGradient(0, 56, 0, 178);
  trg.addColorStop(0, "#1a3c57"); trg.addColorStop(0.5, "#2f5e80"); trg.addColorStop(1, "#18364e");
  fillPath(ctx, topR); ctx.fillStyle = trg; ctx.fill();
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    inkLine(ctx, 588 + t * 360, 58, 464 + t * 608, 172, rand, 1.9, "rgba(14,28,42,0.58)");
  }
  ctx.fillStyle = "#f5ede0";
  ctx.fillRect(580, 50, 376, 13);
  ctx.fillRect(448, 169, 640, 13);
  ctx.fillStyle = "#dcb362";
  ctx.fillRect(574, 36, 22, 26);
  ctx.fillRect(940, 36, 22, 26);
  inkStrokePoly(ctx, topR, rand, 3.2);

  // Subtle center spine crease at x = 768
  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = "rgba(68, 52, 36, 0.5)";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(768, 54); ctx.lineTo(768, 686); ctx.stroke();
  ctx.restore();

  addWatercolorPaper(ctx, W, H, 0.9, 522);
  ctx.restore();
  _northSpineCanvas = c;
  return c;
}

export function createNorthSpineHalfTexture(side) {
  const full = buildNorthSpinePanorama();
  const c = document.createElement("canvas");
  c.width = 768; c.height = 720;
  const ctx = c.getContext("2d");
  ctx.drawImage(full, side === "left" ? 0 : 768, 0, 768, 720, 0, 0, 768, 720);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// =========================================================
// 3. NORTH PAVILION FRONT PLAZA — CROSS-SHAPED WHITE STONE BRIDGE OVER POOL (十字小桥)
// =========================================================
let _plazaGateCanvas = null;
function buildPlazaGatePanorama() {
  if (_plazaGateCanvas) return _plazaGateCanvas;
  const W = 1024, H = 260;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const rand = mulberry32(531);

  // Arched white-stone bridge spanning across the circular pool with central crossing platform!
  const sil = [
    [24, 242], [24, 134], [110, 112], [290, 96], [435, 86], [462, 62],
    [562, 62], [589, 86], [734, 96], [914, 112], [1000, 134], [1000, 242],
  ];
  const cutPts = drawHandCutCardBase(ctx, sil, rand, 22, 14, 2.4);

  ctx.save();
  fillPath(ctx, cutPts);
  ctx.clip();

  // Blue-teal water shimmering underneath the bridge arches!
  const wg = ctx.createLinearGradient(0, 165, 0, 242);
  wg.addColorStop(0, "#4ea8ba");
  wg.addColorStop(1, "#2a6f86");
  ctx.fillStyle = wg;
  ctx.fillRect(24, 165, 976, 80);
  for (let x = 60; x < 960; x += 64) {
    inkLine(ctx, x, 206 + (x % 3) * 4, x + 36, 206 + (x % 3) * 4, rand, 1.8, "rgba(230,248,255,0.65)");
    inkLine(ctx, x + 16, 224, x + 46, 224, rand, 1.5, "rgba(230,248,255,0.5)");
  }

  // White-stone bridge deck & arched underside piers
  ctx.fillStyle = "#f2eadb";
  ctx.beginPath();
  ctx.moveTo(24, 134); ctx.lineTo(435, 88); ctx.lineTo(589, 88); ctx.lineTo(1000, 134);
  ctx.lineTo(1000, 178);
  // 3 graceful stone arches over the pool water
  ctx.lineTo(910, 178);
  ctx.quadraticCurveTo(790, 142, 670, 178);
  ctx.lineTo(620, 178);
  ctx.quadraticCurveTo(512, 132, 404, 178);
  ctx.lineTo(354, 178);
  ctx.quadraticCurveTo(234, 142, 114, 178);
  ctx.lineTo(24, 178);
  ctx.closePath();
  ctx.fill();
  inkLine(ctx, 24, 134, 435, 88, rand, 2.6);
  inkLine(ctx, 435, 88, 589, 88, rand, 2.6);
  inkLine(ctx, 589, 88, 1000, 134, rand, 2.6);

  // Carved marble balustrade posts & central crossing pier
  ctx.fillStyle = "#e6dcc8";
  ctx.fillRect(462, 66, 100, 174);
  inkStrokePoly(ctx, [[462, 66], [562, 66], [562, 240], [462, 240]], rand, 2.4);
  for (let x = 62; x <= 962; x += 52) {
    if (x > 445 && x < 578) continue;
    const topY = x < 512 ? 132 - (x / 512) * 38 : 94 + ((x - 512) / 512) * 38;
    ctx.fillStyle = "#faf3e6";
    ctx.fillRect(x - 6, topY - 4, 12, 44);
    inkLine(ctx, x - 6, topY - 4, x - 6, topY + 40, rand, 1.8, "#584838");
    inkLine(ctx, x + 6, topY - 4, x + 6, topY + 40, rand, 1.8, "#584838");
  }
  // Bridge piers dipping into the water
  [114, 354, 620, 910].forEach((px) => {
    ctx.fillStyle = "#ddd2bc";
    ctx.fillRect(px - 14, 174, 28, 66);
    inkLine(ctx, px - 14, 174, px - 14, 240, rand, 2.0);
    inkLine(ctx, px + 14, 174, px + 14, 240, rand, 2.0);
  });

  // Subtle brass plaque at bridge center
  ctx.fillStyle = "#263c38";
  ctx.fillRect(474, 98, 76, 34);
  ctx.fillStyle = "#f2d282";
  ctx.font = '700 18px "Noto Serif SC", serif';
  ctx.textAlign = "center";
  ctx.fillText("十字桥", 512, 121);

  addWatercolorPaper(ctx, W, H, 0.8, 532);
  ctx.restore();
  _plazaGateCanvas = c;
  return c;
}

export function createPlazaGateHalfTexture(side) {
  const full = buildPlazaGatePanorama();
  const c = document.createElement("canvas");
  c.width = 512; c.height = 260;
  const ctx = c.getContext("2d");
  ctx.drawImage(full, side === "left" ? 0 : 512, 0, 512, 260, 0, 0, 512, 260);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================
// 4. EAST & WEST SIDE PAVILIONS (东馆·楚文化馆 & 西馆·编钟馆, matching aerial photo!)
// =========================================================
export function createSidePavilionTexture(side = "west") {
  const W = 720, H = 460;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const rand = mulberry32(side === "west" ? 561 : 562);

  // Classic Chu-style blue-glazed hipped-roof flanking pavilion silhouette!
  const sil = [
    [28, 444], [28, 258], [62, 232], [112, 148], [210, 82],
    [510, 82], [608, 148], [658, 232], [692, 258], [692, 444],
  ];
  const cutPts = drawHandCutCardBase(ctx, sil, rand, 24, 15, 2.4);

  ctx.save();
  fillPath(ctx, cutPts);
  ctx.clip();

  // Pale sandstone Chu high-platform base
  ctx.fillStyle = "#ede4d2";
  ctx.fillRect(28, 264, 664, 180);
  ctx.fillStyle = "#dfd4be";
  ctx.fillRect(28, 378, 664, 66);
  inkLine(ctx, 28, 378, 692, 378, rand, 2.4);

  // Recessed glass gallery windows & stone columns
  ctx.fillStyle = "#3b4c57";
  ctx.fillRect(72, 286, 576, 78);
  for (let x = 96; x <= 624; x += 58) {
    ctx.fillStyle = "#f2eadb";
    ctx.fillRect(x, 282, 18, 86);
    inkLine(ctx, x, 282, x, 368, rand, 1.8);
    inkLine(ctx, x + 18, 282, x + 18, 368, rand, 1.8);
  }

  // Iconic deep-blue glazed Chu hipped roof (matching the aerial photo's East/West pavilions!)
  const roofPts = [[50, 248], [210, 86], [510, 86], [670, 248]];
  const rg = ctx.createLinearGradient(0, 86, 0, 248);
  rg.addColorStop(0, "#1d4b6e");
  rg.addColorStop(0.55, "#28618a");
  rg.addColorStop(1, "#183c59");
  fillPath(ctx, roofPts);
  ctx.fillStyle = rg;
  ctx.fill();

  // Crisp roof rib lines & white dormer band along lower eaves (signature detail from aerial photo!)
  for (let x = 100; x <= 620; x += 28) {
    const topX = 210 + ((x - 50) / 620) * 300;
    inkLine(ctx, topX, 90, x, 246, rand, 1.4, "rgba(220,238,250,0.28)");
  }
  // White stone ridge trim
  inkLine(ctx, 210, 86, 510, 86, rand, 5.5, "#f5eee0");
  inkLine(ctx, 210, 86, 50, 248, rand, 4.5, "#f5eee0");
  inkLine(ctx, 510, 86, 670, 248, rand, 4.5, "#f5eee0");
  inkStrokePoly(ctx, roofPts, rand, 3.0);

  // Lower eave white dormer clerestory windows
  for (let x = 112; x <= 576; x += 78) {
    ctx.fillStyle = "#f5ede0";
    ctx.fillRect(x, 206, 48, 26);
    ctx.fillStyle = "#2b3e4c";
    ctx.fillRect(x + 6, 212, 36, 15);
    inkStrokePoly(ctx, [[x, 206], [x + 48, 206], [x + 48, 232], [x, 232]], rand, 1.8);
  }

  // Wide white eave cornice
  ctx.fillStyle = "#f5ede0";
  ctx.fillRect(36, 248, 648, 20);
  inkLine(ctx, 36, 248, 684, 248, rand, 2.8);
  inkLine(ctx, 36, 268, 684, 268, rand, 2.4);

  // Pavilion name plaque
  ctx.fillStyle = "#1c3631";
  ctx.fillRect(228, 386, 264, 42);
  ctx.strokeStyle = "#dcb668";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(232, 390, 256, 34);
  ctx.fillStyle = "#f5dc99";
  ctx.font = '700 22px "Noto Serif SC", serif';
  ctx.textAlign = "center";
  ctx.fillText(side === "west" ? "西馆 · 编钟馆" : "东馆 · 楚文化馆", W / 2, 415);

  addWatercolorPaper(ctx, W, H, 0.8, side === "west" ? 563 : 564);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// =========================================================
// CONNECTED EAST LAKE HILLS BACKDROP (Bold Hand-Cut Storybook Style)
// =========================================================
let _connectedHillsCanvas = null;
function buildConnectedHillsPanorama() {
  if (_connectedHillsCanvas) return _connectedHillsCanvas;
  const W = 1600, H = 300;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const rand = mulberry32(477);

  const sil = [
    [22, 286], [22, 168], [240, 96], [470, 128], [670, 58],
    [800, 86], [1020, 48], [1280, 92], [1578, 158], [1578, 286],
  ];
  const cutPts = drawHandCutCardBase(ctx, sil, rand, 24, 16, 9.5);

  ctx.save();
  fillPath(ctx, cutPts);
  ctx.clip();
  const hg = ctx.createLinearGradient(0, 24, 0, 286);
  hg.addColorStop(0, "#5c8f9c");
  hg.addColorStop(0.55, "#82b0b2");
  hg.addColorStop(1, "#b8d0c4");
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, H);
  addMarkerWatercolorWash(ctx, W, H, ["78, 134, 150", "134, 178, 152", "226, 212, 178"], 478, 1.0);
  addWatercolorPaper(ctx, W, H, 0.85, 479);
  ctx.restore();
  _connectedHillsCanvas = c;
  return c;
}

export function createConnectedHillsHalfTexture(side) {
  const full = buildConnectedHillsPanorama();
  const c = document.createElement("canvas");
  c.width = 800; c.height = 300;
  const ctx = c.getContext("2d");
  ctx.drawImage(full, side === "left" ? 0 : 800, 0, 800, 300, 0, 0, 800, 300);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================
// STORYBOOK CARTOON TREES, BUSHES & CLOUDS (Irregular Hand-Cut Edges!)
// =========================================================
export function createPaperTreeTexture(variant = 0) {
  const c = document.createElement("canvas");
  c.width = 280; c.height = 340;
  const ctx = c.getContext("2d");
  const rand = mulberry32(500 + variant);

  const palettes = [
    { base: "#538243", mid: "#74a657", accent: "#a8cd7d", trunk: "#755036" },
    { base: "#3e7045", mid: "#5c945d", accent: "#91bd82", trunk: "#66452e" },
    { base: "#7a8f43", mid: "#9db558", accent: "#cbd680", trunk: "#7a583b" },
    { base: "#c47448", mid: "#de955f", accent: "#f2be84", trunk: "#6b4730" }, // autumn osmanthus accent!
  ];
  const p = palettes[variant % palettes.length];

  // Irregular hand-scissored silhouette
  const sil = [
    [114, 322], [116, 206], [42, 188], [26, 128], [64, 62],
    [140, 30], [216, 62], [254, 128], [238, 188], [164, 206], [166, 322],
  ];
  drawHandCutCardBase(ctx, sil, rand, 20, 13, 6.5);

  // Chunky cartoon trunk
  ctx.fillStyle = p.trunk;
  ctx.fillRect(126, 198, 28, 114);
  inkStrokePoly(ctx, [[126, 198], [154, 198], [154, 312], [126, 312]], rand, 2.8);

  // Bold storybook gouache foliage puffs
  const drawCrown = (rS = 1) => {
    ctx.beginPath();
    ctx.arc(140, 128, 76 * rS, 0, Math.PI * 2);
    ctx.arc(84, 154, 52 * rS, 0, Math.PI * 2);
    ctx.arc(196, 154, 52 * rS, 0, Math.PI * 2);
    ctx.arc(140, 82, 54 * rS, 0, Math.PI * 2);
  };
  ctx.fillStyle = p.base; drawCrown(0.96); ctx.fill();

  const puffs = [
    [104, 102, 28], [166, 94, 26], [82, 152, 26], [140, 138, 32],
    [192, 150, 26], [112, 174, 24], [166, 174, 23], [138, 72, 24],
  ];
  puffs.forEach(([x, y, r], i) => {
    ctx.fillStyle = "rgba(28, 38, 20, 0.22)";
    ctx.beginPath(); ctx.arc(x + 4, y + 5, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 === 0 ? p.mid : p.accent;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#34261a"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y, r, -0.9, 1.5); ctx.stroke();
  });

  inkLine(ctx, 140, 208, 114, 156, rand, 2.8, "#47311f");
  inkLine(ctx, 140, 208, 166, 160, rand, 2.8, "#47311f");

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Low chunky cartoon bush cluster (fills park flanks with lush miniature toy depth!)
export function createCartoonBushTexture(variant = 0) {
  const c = document.createElement("canvas");
  c.width = 320; c.height = 180;
  const ctx = c.getContext("2d");
  const rand = mulberry32(560 + variant);

  const sil = [[24, 166], [28, 96], [84, 48], [160, 32], [236, 48], [292, 96], [296, 166]];
  drawHandCutCardBase(ctx, sil, rand, 18, 12, 6.5);

  const cols = variant % 2 === 0
    ? ["#4e7d44", "#72a35a", "#a2c97a", "#f2cf78"]
    : ["#3f6f4c", "#629668", "#94bf8c", "#eb9e8a"];

  [[90, 118, 52], [160, 96, 62], [230, 118, 52]].forEach(([x, y, r], i) => {
    ctx.fillStyle = cols[i % 2];
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#34261a"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  });
  [[122, 102, 26], [192, 106, 24], [156, 78, 24]].forEach(([x, y, r]) => {
    ctx.fillStyle = cols[2];
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  // Cute cartoon blossoms
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = cols[3];
    ctx.beginPath(); ctx.arc(72 + i * 36, 105 + (i % 2) * 18, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3a2818"; ctx.lineWidth = 1.4; ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Hand-drawn Chu Cloud / Scroll Decorative Cutout for Spread 2 staggered richness
export function createChuCloudDecorTexture(variant = 0) {
  const c = document.createElement("canvas");
  c.width = 420; c.height = 240;
  const ctx = c.getContext("2d");
  const rand = mulberry32(630 + variant);

  const sil = [[28, 218], [32, 122], [116, 56], [210, 32], [308, 58], [388, 122], [392, 218]];
  const cutPts = drawHandCutCardBase(ctx, sil, rand, 20, 13, 7.0);

  ctx.save();
  fillPath(ctx, cutPts);
  ctx.clip();
  const bg = variant === 0 ? "#8e2d24" : "#224640";
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 420, 240);
  ctx.strokeStyle = "#e6c174"; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(64, 164);
  ctx.bezierCurveTo(106, 102, 168, 108, 210, 144);
  ctx.bezierCurveTo(256, 94, 322, 108, 356, 164);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(210, 104, 34, 0, Math.PI * 2);
  ctx.stroke();
  addWatercolorPaper(ctx, 420, 240, 0.9, 635 + variant);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Hand-Drawn Watercolor Chu Chime Bell Rack Tier Cutout (bolder cartoon ink + hand-cut feel)
export function createChimesTierCardTexture(bellCount = 7, isUpper = false) {
  const w = 960, h = 480;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  const rand = mulberry32(isUpper ? 601 : 602);

  const drawRackSilhouette = (expand = 0, fill = "#34261a") => {
    ctx.fillStyle = fill;
    ctx.fillRect(46 - expand, 32 - expand, 48 + expand * 2, 434 + expand * 2);
    ctx.fillRect(w - 94 - expand, 32 - expand, 48 + expand * 2, 434 + expand * 2);
    ctx.fillRect(28 - expand, 52 - expand, w - 56 + expand * 2, 46 + expand * 2);
    ctx.fillRect(28 - expand, 232 - expand, w - 56 + expand * 2, 48 + expand * 2);
    [98, 280].forEach((by, rowIdx) => {
      const n = rowIdx === 0 ? bellCount + 2 : bellCount;
      const bw = rowIdx === 0 ? 64 : 88;
      const bh = rowIdx === 0 ? 116 : 158;
      const span = w - 240;
      for (let i = 0; i < n; i++) {
        const cx = 120 + (n === 1 ? span / 2 : (i / (n - 1)) * span);
        const s = 1 - (i / Math.max(1, n)) * 0.16;
        const hw = (bw * s) / 2 + expand;
        const hh = bh * s + expand;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.72, by - expand);
        ctx.lineTo(cx + hw * 0.72, by - expand);
        ctx.lineTo(cx + hw, by + hh);
        ctx.quadraticCurveTo(cx, by + hh - 16, cx - hw, by + hh);
        ctx.closePath();
        ctx.fill();
      }
    });
  };

  drawRackSilhouette(15, "#34261a");
  drawRackSilhouette(9, "#f6eedf");

  [46, w - 94].forEach((px) => {
    ctx.fillStyle = "#6e624b"; ctx.fillRect(px, 32, 48, 434);
    ctx.fillStyle = "#d9af5f"; ctx.fillRect(px - 6, 32, 60, 22);
    ctx.fillRect(px - 8, 424, 64, 42);
    inkStrokePoly(ctx, [[px, 32], [px + 48, 32], [px + 48, 466], [px, 466]], rand, 2.8);
  });

  [52, 232].forEach((by) => {
    ctx.fillStyle = "#241d19"; ctx.fillRect(28, by, w - 56, 46);
    ctx.fillStyle = "#bd392b"; ctx.fillRect(34, by + 10, w - 68, 26);
    ctx.strokeStyle = "#e8c272"; ctx.lineWidth = 2.6;
    for (let x = 52; x < w - 68; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, by + 23); ctx.lineTo(x + 14, by + 12);
      ctx.lineTo(x + 28, by + 23); ctx.lineTo(x + 14, by + 34);
      ctx.closePath(); ctx.stroke();
    }
    inkStrokePoly(ctx, [[28, by], [w - 28, by], [w - 28, by + 46], [28, by + 46]], rand, 2.8);
  });

  [98, 280].forEach((by, rowIdx) => {
    const n = rowIdx === 0 ? bellCount + 2 : bellCount;
    const bw = rowIdx === 0 ? 64 : 88;
    const bh = rowIdx === 0 ? 116 : 158;
    const span = w - 240;
    for (let i = 0; i < n; i++) {
      const cx = 120 + (n === 1 ? span / 2 : (i / (n - 1)) * span);
      const s = 1 - (i / Math.max(1, n)) * 0.16;
      const hw = (bw * s) / 2;
      const hh = bh * s;
      const bg = ctx.createLinearGradient(cx - hw, by, cx + hw, by);
      bg.addColorStop(0, "#5e5645");
      bg.addColorStop(0.35, "#a69778");
      bg.addColorStop(0.7, "#7c7058");
      bg.addColorStop(1, "#494133");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.72, by);
      ctx.lineTo(cx + hw * 0.72, by);
      ctx.lineTo(cx + hw, by + hh);
      ctx.quadraticCurveTo(cx, by + hh - 16, cx - hw, by + hh);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#2e2218"; ctx.lineWidth = 2.6; ctx.stroke();

      ctx.fillStyle = "#d9bc7a";
      for (let r = 0; r < 3; r++) {
        for (let col = -1; col <= 1; col += 2) {
          ctx.beginPath();
          ctx.arc(cx + col * hw * 0.42, by + hh * (0.24 + r * 0.14), 3.6 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      inkLine(ctx, cx - hw * 0.78, by + hh * 0.68, cx + hw * 0.78, by + hh * 0.68, rand, 1.8, "#e0c27e");
    }
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createChuBackdropTexture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 420;
  const ctx = c.getContext("2d");
  const rand = mulberry32(688);

  const sil = [
    [40, 404], [40, 178], [210, 124], [340, 134], [512, 34],
    [684, 134], [814, 124], [984, 178], [984, 404],
  ];
  const cutPts = drawHandCutCardBase(ctx, sil, rand, 24, 16, 8.5);

  ctx.save();
  fillPath(ctx, cutPts);
  ctx.clip();
  const g = ctx.createLinearGradient(0, 30, 0, 404);
  g.addColorStop(0, "#244742");
  g.addColorStop(1, "#162e2a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 420);
  addWatercolorPaper(ctx, 1024, 420, 0.9, 88);

  ctx.strokeStyle = "rgba(226, 192, 118, 0.52)";
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(512, 210, 118, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(226, 192, 118, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(512, 210, 152, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = "rgba(244, 218, 158, 0.94)";
  ctx.font = '700 36px "Noto Serif SC", "Noto Sans SC", serif';
  ctx.textAlign = "center";
  ctx.fillText("湖  博  镇  馆  之  宝", 512, 186);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
